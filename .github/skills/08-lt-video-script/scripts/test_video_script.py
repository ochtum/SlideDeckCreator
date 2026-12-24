import json
from pathlib import Path
import struct
import tempfile
import unittest
import zlib

from prepare_script import collect, prepare, nekomiya_draft
from validate_script import validate


STORY = r"""## 全体のテーマ

問い合わせを減らす

## セクションごとのテーマ

| 1〜2 | 相談 | 記録を直す |

## ページごとの進行表

| 1 | 00:00 | 00:08 | 相談 | 誰が記録を読むか |
| 2 | 00:08 | 00:12 | 相談 | A \| B を比較する |
"""
HTML = """
<section class="slide dark" data-delivery-scope="live" data-slide-id="s08" data-spoken-note="誰に聞くか"></section>
<section class="slide" data-delivery-scope="appendix" data-slide-id="a01"></section>
<section class="slide" data-delivery-scope="live" data-slide-id="s05"></section>
"""


def png():
    def chunk(code, data):
        return struct.pack(">I", len(data)) + code + data + struct.pack(">I", zlib.crc32(code + data))
    header = struct.pack(">II5B", 1632, 918, 8, 0, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
            + chunk(b"IDAT", zlib.compress(bytes(1633 * 918))) + chunk(b"IEND", b""))


class IntakeTest(unittest.TestCase):
    def test_slide_order_is_position_not_id(self):
        pages = collect(STORY, HTML)["pages"]
        self.assertEqual([p["slideId"] for p in pages], ["s08", "s05"])
        self.assertEqual(pages[0]["notes"], "誰に聞くか")
        self.assertEqual(pages[1]["sectionTheme"], "記録を直す")
        self.assertEqual(pages[1]["theme"], "A | B を比較する")

    def test_inconsistent_story_or_live_slides(self):
        for doc, html in [(STORY, HTML.replace("appendix", "live")),
                          (STORY.replace("1〜2", "1"), HTML),
                          (STORY.replace("| 2 |", "| 1 |"), HTML),
                          (STORY, HTML.replace("s05", "s08"))]:
            with self.assertRaises(ValueError):
                collect(doc, html)


class ScriptTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.work = Path(tmp.name)
        self.slides = self.work / "public" / "slides"
        self.slides.mkdir(parents=True)
        self.source = collect(STORY, HTML)
        (self.work / "source.json").write_text(json.dumps(self.source), encoding="utf8")
        self.script = dict(theme=self.source["theme"], fps=24, pages=[])
        image = png()
        for item in self.source["pages"]:
            n = item["page"]
            (self.slides / f"{n:02}.png").write_bytes(image)
            self.script["pages"].append(dict(
                page=n, title="記録", chapter="相談", theme=item["theme"],
                cues=[dict(id=f"p{n}", text="記録を見ます。", focus=[0, 0, 1632, 918])]))
        self.cue = self.script["pages"][1]["cues"][0]
        self.path = self.work / "draft.json"

    def verify(self):
        self.path.write_text(json.dumps(self.script), encoding="utf8")
        return validate(self.work, self.path)

    def test_alternate_and_silent_cue(self):
        self.cue.update(text="", holdSec=1.5)
        self.assertEqual(self.verify(), (2, 2))
        self.assertFalse((self.work / "script.json").exists())

    def test_nekomiya_draft_keeps_source_and_does_not_overwrite(self):
        path = prepare(self.work, self.source, nekomiya=True)
        script = self.work / "script.json"
        original = script.read_bytes()
        draft = json.loads(original)
        self.assertEqual(json.loads(path.read_bytes()), self.source)
        self.assertEqual([p["theme"] for p in draft["pages"]], [p["theme"] for p in self.source["pages"]])
        self.assertEqual([c["guide"] for c in draft["pages"][0]["cues"]], ["kohaku-long", "kohaku"])
        self.assertEqual(draft["pages"][1]["cues"], [])
        with self.assertRaisesRegex(ValueError, "既存"):
            prepare(self.work, dict(self.source, theme="changed"), nekomiya=True)
        self.assertEqual(script.read_bytes(), original)
        self.assertEqual(json.loads(path.read_bytes()), self.source)

    def test_nekomiya_requires_two_correct_intros_and_dialogue(self):
        self.script = nekomiya_draft(self.source)
        opening = self.script["pages"][0]["cues"]
        body = self.script["pages"][1]["cues"]
        body.append(dict(id="answer", text="まず試してみよう。"))
        self.verify()
        with self.assertRaisesRegex(ValueError, "本編"):
            validate(self.work, self.path, nekomiya=True)
        body.insert(0, dict(id="question", text="つき姉、どうするの？", guide="kohaku"))
        self.verify()
        self.assertEqual(validate(self.work, self.path, nekomiya=True), (2, 4))
        opening.reverse()
        with self.assertRaisesRegex(ValueError, "月乃"):
            self.verify()
        opening.reverse()
        opening[1]["guide"] = "kohaku-long"
        with self.assertRaisesRegex(ValueError, "intro-hoshino"):
            self.verify()

    def test_guide_selection(self):
        for name in ("girl", "cat", "ruby", "kohaku", "kohaku-long"):
            self.script["guide"] = name
            self.assertEqual(self.verify(), (2, 2))
        self.script["guide"] = "unknown"
        with self.assertRaisesRegex(ValueError, "guide"):
            self.verify()

    def test_sister_guide_per_cue(self):
        self.cue["guide"] = "kohaku-long"
        with self.assertRaisesRegex(ValueError, "guide"):
            self.verify()
        for main, cue in [("kohaku", "kohaku-long"), ("kohaku-long", "kohaku")]:
            self.script["guide"], self.cue["guide"] = main, cue
            self.assertEqual(self.verify(), (2, 2))
        for main, cue in [("cat", "kohaku"), ("kohaku", "girl"), ("kohaku-long", None)]:
            self.script["guide"], self.cue["guide"] = main, cue
            with self.assertRaisesRegex(ValueError, "guide"):
                self.verify()

    def test_reject_bad_cues(self):
        baseline = self.cue.copy()
        for change in [dict(id="P1"), dict(id="../other"), dict(holdSec=3), dict(text=""),
                       dict(text="", holdSec=True), dict(text="", reading="発話", holdSec=1),
                       dict(text="い" * 65), dict(text="断\n行"), dict(focus=[1, 0, 1632, 3]),
                       dict(focus=[1, 1, 0, 1]), dict(pose="invalid"), dict(reading="  ")]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.cue.clear()
                self.cue.update(baseline, **change)
                self.verify()

    def test_wrong_page_theme_or_image(self):
        page = self.script["pages"][1]
        page["theme"] = "別のテーマ"
        with self.assertRaisesRegex(ValueError, "テーマ"):
            self.verify()
        page["theme"] = self.source["pages"][1]["theme"]
        (self.slides / "02.png").write_bytes(b"not png")
        with self.assertRaisesRegex(ValueError, "PNG"):
            self.verify()
        self.assertEqual(validate(self.work, self.path, script_only=True), (2, 2))
        with self.assertRaisesRegex(ValueError, "自己紹介"):
            validate(self.work, self.path, script_only=True, nekomiya=True)
