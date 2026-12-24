from contextlib import redirect_stderr, redirect_stdout
from copy import deepcopy
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

import yaml

import story_map as sm


MAP = """flowchart LR
    %% 内部の確認メモ
    overall["全体のテーマ：合意した条件を設計に残して手戻りを減らす"]
    sec_title["タイトル：AIと進める要件定義の流れを紹介する"]
    overall --> sec_title
    s01["1. タイトル：AIと商談の要件を整理する"]
    sec_title --> s01
    sec_req["要件定義：利用者が迷わず行動できる条件を決める"]
    overall --> sec_req
    example["2. 要件定義：顧客とモックを試す"]
    s03["3. 要件定義：合意事項を要件メモに残す"]
    sec_req --> example
    sec_req --> s03
"""


def page(key, title, seconds):
    return {"id": key, "title": title, "delivery_scope": "live",
            "delivery": {"estimated_seconds": seconds}, "spoken_note": "非公開の発表者ノート"}


def write(path, obj):
    path.write_text(yaml.safe_dump(obj, allow_unicode=True), encoding="utf-8")


class StoryMapTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        folder = Path(tmp.name) / "parts" / "part-02"
        folder.mkdir(parents=True)
        self.source = folder / "01-story.mmd"
        self.source.write_bytes(b"\xef\xbb\xbf" + MAP.replace("\n", "\r\n").encode())
        self.story = folder / "01-story.yaml"
        self.blueprint = folder / "02-blueprint.yaml"
        self.doc = {
            "story": {"core_claim": "合意した条件を設計に残して手戻りを減らす"},
            "project": {"title": "商談管理", "duration_minutes": 2,
                        "time_budget": {"q_and_a_seconds": 10, "buffer_seconds": 40}},
            "story_map": {"data_file": "01-story.mmd", "content_sha256": sm.digest(MAP)},
            "slides": [page("s01", "表紙", 10), page("example", "実演", 70), page("s03", "合意", 10),
                       {"id": "a01", "title": "補足 | 確認例", "delivery_scope": "appendix"},
                       {"id": "a02", "title": "出典", "delivery_scope": "reference"}],
        }
        write(self.story, self.doc)
        write(self.blueprint, dict(self.doc, source_story="./01-story.yaml"))
        self.html = folder / "index.html"
        self.html.write_text(
            '<script>let str = \'<section class="slide">\';</script>' + "".join(
                f'<section class="slide page" data-slide-id="{key}" data-delivery-scope="{scope}" '
                f'data-title="{title}" data-estimated-seconds="{secs}"></section>'
                for key, scope, title, secs in sm.slide_list(self.doc)
            ), encoding="utf-8")
        self.published = folder / "story.md"
        self.zip_path = folder / "index_html.zip"
        self.inputs = ["--story", self.story, "--blueprint", self.blueprint, "--html", self.html]

    def run_cli(self, *args, ok=True):
        log = StringIO()
        with redirect_stderr(log), redirect_stdout(log):
            status = sm.main(list(map(str, args)))
        self.assertEqual(status, 0 if ok else 1, log.getvalue())
        return log.getvalue()

    def test_plan_and_publication(self):
        self.assertIn(sm.digest(MAP), self.run_cli("plan", "--map", self.source))
        self.run_cli("export", *self.inputs, "--out", self.published)
        text = sm.read(self.published)
        self.assertIn("本編 01:30　｜　質疑 00:10　｜　予備 00:20", text)
        self.assertIn("## 全体のテーマ\n\n合意した条件を設計に残して手戻りを減らす", text)
        self.assertIn("| 2〜3 | 要件定義 | 利用者が迷わず行動できる条件を決める |", text)
        self.assertIn("| ページ | 開始 | 終了 | セクション | 話す内容 |", text)
        self.assertIn("| 2 | 00:10 | 01:20 | 要件定義 | 顧客とモックを試す |", text)
        self.assertIn('example["2. 要件定義：顧客とモックを試す"]', text)
        self.assertIn("| 4 | 補足 \\| 確認例 |", text)
        self.assertIn("| 5 | 出典 |", text)
        for private in ("非公開", "内部の確認メモ", str(self.source), "a01 -->"):
            self.assertNotIn(private, text)
        code = text.split("```mermaid\n")[1].split("```")[0]
        self.assertEqual(sm.parse(code), sm.parse(MAP))
        with ZipFile(self.zip_path, "w") as archive:
            archive.write(self.published, "story.md")
            archive.write(self.html, "index.html")
        args = ["check", *self.inputs, "--published", self.published, "--zip", self.zip_path, "--require-contract"]
        self.run_cli(*args)
        with ZipFile(self.zip_path, "w") as archive:
            archive.writestr("story.md", "古い配布版")
        self.assertIn("ZIP", self.run_cli(*args, ok=False))
        self.published.write_text(text.replace("00:10", "00:00"), encoding="utf-8")
        self.assertIn("story.md", self.run_cli(*args, ok=False))

    def test_bad_arrows_page_numbers_and_topics(self):
        for bad in (MAP.replace("sec_req --> example", "example --> s01"),
                    MAP.replace(" --> s03", ""), MAP + "s03 --> s01",
                    MAP + "s01 --> s03", MAP + "example --> s03",
                    MAP.replace("2. ", "3. "), MAP.replace("顧客とモックを試す", "   "),
                    MAP.replace("example", "s01"), MAP.replace(" --> s03", " --> s04"),
                    MAP.replace("flowchart LR", "flowchart TD"), MAP + "click s01 callback"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                sm.parse(bad)
        self.assertEqual(len(sm.parse(MAP.split('    sec_req[')[0]).pages), 1)

    def test_hierarchy_has_one_root_and_one_parent_per_node(self):
        for bad in (MAP.replace("全体のテーマ：", "別のラベル："),
                    MAP.replace("sec_req --> example", "overall --> example"),
                    MAP.replace("sec_req --> example", "sec_title --> example"),
                    MAP.replace("sec_req --> example", "example --> example"),
                    MAP.replace("overall --> sec_req", "sec_title --> sec_req"),
                    MAP.replace("overall --> sec_req", ""),
                    MAP + 'sec_empty["説明：根拠を示す"]\noverall --> sec_empty',
                    MAP + "sec_title --> s03",
                    MAP.replace("2. 要件定義：", "2. 基本設計："),
                    MAP.replace("sec_req --> example", "sec_req --> s03").replace(
                        "sec_req --> s03\n    sec_req --> s03", "sec_req --> s03\n    sec_req --> example")):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                sm.parse(bad)

    def test_overall_must_match_story(self):
        self.doc["story"]["core_claim"] = "異なる主張"
        with self.assertRaisesRegex(ValueError, "core_claim"):
            sm.validate(self.story, self.doc)

    def test_section_is_required_and_topic_may_contain_colons(self):
        for prefix in ("", "：", "　：", "提案:"):
            with self.subTest(prefix=prefix), self.assertRaisesRegex(ValueError, "全角コロン"):
                sm.parse(MAP.replace("要件定義：", prefix))
        changed = MAP.replace("要件定義：", "提案：例：")
        page = sm.parse(changed).pages[1]
        self.assertEqual((page.section, page.topic), ("提案", "例：顧客とモックを試す"))
        self.assertIn('example["2. 提案：例：顧客とモックを試す"]', sm.diagram(sm.parse(changed)))

    def test_section_change_requires_republication(self):
        self.run_cli("export", *self.inputs, "--out", self.published)
        changed = MAP.replace("要件定義：", "提案：")
        self.source.write_text(changed, encoding="utf-8")
        self.assertIn("plan", self.run_cli("check", *self.inputs, ok=False))
        self.doc["story_map"]["content_sha256"] = sm.digest(changed)
        write(self.story, self.doc)
        write(self.blueprint, self.doc)
        self.assertIn("story.md", self.run_cli(
            "check", *self.inputs, "--published", self.published, ok=False))

    def test_live_ids_and_scope(self):
        for change in ("duplicate", "missing", "reordered", "appendix_inside"):
            doc = deepcopy(self.doc)
            slides = doc["slides"]
            if change == "duplicate":
                slides[1]["id"] = "s01"
            elif change == "missing":
                slides.pop(1)
            elif change == "reordered":
                slides[1], slides[2] = slides[2], slides[1]
            else:
                slides[1], slides[3] = slides[3], slides[1]
            with self.subTest(change=change), self.assertRaises(ValueError):
                sm.validate(self.story, doc)

    def test_bad_timings(self):
        for value in (None, 0, -1, True, 91):
            doc = deepcopy(self.doc)
            doc["slides"][1]["delivery"]["estimated_seconds"] = value
            with self.subTest(value=value), self.assertRaises(ValueError):
                sm.validate(self.story, doc)

    def test_stale_or_missing_map(self):
        self.source.write_text(MAP.replace("試す", "確認する"), encoding="utf-8")
        self.assertIn("plan", self.run_cli("check", *self.inputs, ok=False))
        self.source.unlink()
        self.run_cli("check", *self.inputs, ok=False)

    def test_stale_blueprint_and_html_do_not_overwrite(self):
        self.published.write_text("手編集", encoding="utf-8")
        export = ["export", *self.inputs, "--out", self.published]
        changed = deepcopy(self.doc)
        changed["slides"][1]["delivery"]["estimated_seconds"] = 69
        write(self.blueprint, changed)
        self.assertIn("Blueprint", self.run_cli(*export, ok=False))
        write(self.blueprint, self.doc)
        self.html.write_text(sm.read(self.html).replace('data-slide-id="example"', 'data-slide-id="s03"'),
                             encoding="utf-8")
        self.assertIn("HTML", self.run_cli(*export, ok=False))
        self.assertEqual(sm.read(self.published), "手編集")

    def test_only_legacy_documents_may_skip(self):
        del self.doc["story_map"]
        write(self.story, self.doc)
        self.run_cli("check", *self.inputs, ok=False)
        write(self.blueprint, self.doc)
        self.assertIn("SKIP", self.run_cli("check", *self.inputs, "--published", self.published))
        self.run_cli("check", *self.inputs, "--require-contract", ok=False)
        self.run_cli("export", *self.inputs, "--out", self.published, ok=False)
        write(self.story, {"kind": "lt-slide-series"})
        self.assertIn("パート", self.run_cli("check", "--story", self.story, ok=False))


if __name__ == "__main__":
    unittest.main()
