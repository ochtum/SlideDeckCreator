#!/usr/bin/env python3
"""Validate the talk, section and page themes in Mermaid and publish a timed outline."""

import argparse
from dataclasses import dataclass
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
import zipfile

import yaml


IDENT = r"[a-zA-Z_][a-zA-Z0-9_-]*"
NODE = re.compile(rf'({IDENT})\["([^"<>\x00-\x1f]+)"\]')
EDGE = re.compile(rf"({IDENT})\s+-->\s+({IDENT})")
NUMBERED = re.compile(r"([1-9][0-9]*)\. (.+)")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding="utf-8-sig")


def load(path):
    doc = yaml.safe_load(read(path))
    require(isinstance(doc, dict), f"{path}: YAMLのトップレベルはマッピングにしてください")
    require(doc.get("kind") != "lt-slide-series", "マニフェストではなく各パートのStoryを指定してください")
    return doc


@dataclass(frozen=True)
class Page:
    key: str
    number: int
    section: str
    topic: str


@dataclass
class Section:
    key: str
    name: str
    theme: str
    pages: list[Page]


@dataclass
class StoryMap:
    theme: str
    sections: list[Section]

    @property
    def pages(self):
        return [page for section in self.sections for page in section.pages]


def parse(text):
    """Node order gives the spoken order. Edges express the hierarchy only."""
    lines = [(n, line.strip()) for n, line in enumerate(text.splitlines(), 1)
             if line.strip() and not line.lstrip().startswith("%%")]
    require(lines and lines[0][1] == "flowchart LR",
            "flowchart LR で全体・セクション・ページの3階層を記述してください。旧形式の図は01で移行します")
    labels, children, parents = {}, {}, {}
    for n, line in lines[1:]:
        node = NODE.fullmatch(line)
        edge = EDGE.fullmatch(line)
        if edge:
            parent, child = edge.groups()
            require(child not in parents, f"{n}行目: {child} への矢印が重複しています")
            children.setdefault(parent, []).append(child)
            parents[child] = parent
            continue
        require(node, f"{n}行目: ノードと親子を結ぶ矢印を別々の行に書いてください")
        key, label = node.groups()
        require(key not in labels and key != "end", f"{n}行目: IDの重複または予約語 {key}")
        name, separator, topic = label.partition("：")
        require(separator and name.strip() and topic.strip(), f"{n}行目: 名前とテーマを全角コロンで区切ってください")
        labels[key] = (name.strip(), topic.strip())

    require(next(iter(labels), None) == "overall" and labels["overall"][0] == "全体のテーマ",
            '最初のノードを overall["全体のテーマ：一番伝えたいこと"] にしてください')
    require(children.keys() <= labels.keys() and parents.keys() <= labels.keys(), "未定義のノードへの矢印があります")
    require(set(parents) == set(labels) - {"overall"}, "全体以外の各ノードに一つずつ親が必要です")
    sections, page_ids = [], []
    for key, (name, theme) in labels.items():
        if key == "overall":
            continue
        if key.startswith("sec_"):
            require(parents[key] == "overall" and children.get(key), f"{key} は全体の直下に置き、ページを割り当ててください")
            require(not NUMBERED.fullmatch(name), f"{key} のラベルにはページ番号を付けません")
            sections.append(Section(key, name, theme, []))
        else:
            page_ids.append(key)
    require(sections and children.get("overall") == [s.key for s in sections],
            "全体の直下にはセクションだけを宣言順に接続してください")
    number = 0
    for section in sections:
        for key in children[section.key]:
            number += 1
            label, topic = labels[key]
            match = NUMBERED.fullmatch(label)
            require(key not in children and match and int(match[1]) == number,
                    f"{key}: セクションの直下は本編のページです。投影順の {number} ページ目を確認してください")
            require(match[2].strip() == section.name, f"{key} のセクション名を親の「{section.name}」と合わせてください")
            section.pages.append(Page(key, number, section.name, topic))
    tree = StoryMap(labels["overall"][1], sections)
    require([p.key for p in tree.pages] == page_ids,
            "枝をたどったページ順と宣言順が一致しません。孤立・循環・逆戻りを確認してください")
    return tree


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def diagram(tree):
    # Rebuild the public tree without private source comments or directives.
    lines = ["flowchart LR", f'    overall["全体のテーマ：{tree.theme}"]']
    for section in tree.sections:
        lines.extend(["", f'    {section.key}["{section.name}：{section.theme}"]',
                      f"    overall --> {section.key}"])
        lines.extend(f'    {p.key}["{p.number}. {p.section}：{p.topic}"]' for p in section.pages)
        lines.extend(f'    {section.key} --> {p.key}' for p in section.pages)
    return "\n".join(lines)


def binding(story_path, contract):
    require(isinstance(contract, dict), "Story に story_map を設定してください")
    require(set(contract) == {"data_file", "content_sha256"},
            "story_map は data_file と content_sha256 の2項目で指定してください")
    require(contract.get("data_file") in ("01-story.mmd", "./01-story.mmd"),
            "story_map.data_file は Story と同じ場所の 01-story.mmd を指定してください")
    text = read(story_path.with_name("01-story.mmd"))
    tree = parse(text)
    require(digest(text) == contract.get("content_sha256"),
            "01-story.mmd が変わりました。plan で変更を読み、順序・内容・時間を合わせてからハッシュを更新してください")
    return tree


class Deck(HTMLParser):
    def __init__(self):
        super().__init__()
        self.slides = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if "slide" in (fields.get("class") or "").split():
            scope = fields.get("data-delivery-scope")
            seconds = fields.get("data-estimated-seconds") if scope == "live" else ""
            self.slides.append((fields.get("data-slide-id"), scope, fields.get("data-title"), seconds))


def integer(value, field, minimum=0):
    require(type(value) is int and value >= minimum, f"{field} は {minimum} 以上の整数が必要です")
    return value


def slide_list(doc):
    slides = doc.get("slides")
    require(isinstance(slides, list) and slides, "slides がありません")
    result, seen = [], set()
    ended = False
    for i, slide in enumerate(slides, 1):
        require(isinstance(slide, dict), f"p.{i} のスライドが不正です")
        key, title, scope = slide.get("id"), slide.get("title"), slide.get("delivery_scope")
        require(isinstance(key, str) and key and key not in seen, f"p.{i} のスライドIDが空か重複しています")
        seen.add(key)
        require(isinstance(title, str) and title.strip(), f"{key} のタイトルがありません")
        require(scope in ("live", "appendix", "reference"), f"{key} の delivery_scope が不正です")
        seconds = ""
        if scope == "live":
            require(not ended, f"{key}: 補足・参考資料の後に本編があります")
            delivery = slide.get("delivery")
            seconds = integer(delivery.get("estimated_seconds") if isinstance(delivery, dict) else None,
                              f"{key} の delivery.estimated_seconds", 1)
        else:
            ended = True
        result.append((key, scope, title, str(seconds)))
    return result


def compare(expected, actual, label):
    require(len(actual) == len(expected), f"{label} と Story で枚数が違います")
    for page, (left, right) in enumerate(zip(expected, actual), 1):
        require(left == right, f"{label} p.{page} と Story のID・順序・公開範囲・タイトル・秒数を照合してください")


def budget(project, seconds):
    require(isinstance(project, dict) and isinstance(project.get("title"), str)
            and project["title"].strip(), "project.title が必要です")
    total = integer(project.get("duration_minutes"), "duration_minutes", 1) * 60
    planned = project.get("time_budget", {})
    require(isinstance(planned, dict), "time_budget が不正です")
    qa = integer(planned.get("q_and_a_seconds", 0), "q_and_a_seconds")
    # Greetings may already be included in buffer_seconds. Count each slide once.
    remaining = total - seconds - qa
    require(remaining >= 0, f"本編と質疑で持ち時間を {-remaining} 秒超過します")
    return qa, remaining


def clock(seconds):
    return f"{seconds // 60:02d}:{seconds % 60:02d}"


def markdown(text):
    text = " ".join(text.split())
    return re.sub(r"([\\*_{}#<>\[\]~|`])", r"\\\1", text)


def publish(project, tree, slides):
    live = [int(s[3]) for s in slides if s[1] == "live"]
    seconds = sum(live)
    qa, reserve = budget(project, seconds)
    lines = [
        f"# {markdown(project['title'])}", "",
        f"持ち時間 {project['duration_minutes']}分　｜　本編 {clock(seconds)}　｜　質疑 {clock(qa)}　｜　予備 {clock(reserve)}",
        "", "## 全体のテーマ", "", markdown(tree.theme), "",
        "## セクションごとのテーマ", "",
        "| ページ | セクション | このセクションで伝えること |", "| ---: | :--- | :--- |",
    ]
    for section in tree.sections:
        start, end = section.pages[0].number, section.pages[-1].number
        span = str(start) if start == end else f"{start}〜{end}"
        lines.append(f"| {span} | {markdown(section.name)} | {markdown(section.theme)} |")
    lines.extend([
        "", "## ページごとの進行表", "",
        "開始・終了は登壇開始からの目安です。", "",
        "| ページ | 開始 | 終了 | セクション | 話す内容 |", "| ---: | ---: | ---: | :--- | :--- |",
    ])
    elapsed = 0
    for page, duration in zip(tree.pages, live):
        until = elapsed + duration
        lines.append(f"| {page.number} | {clock(elapsed)} | {clock(until)} | "
                     f"{markdown(page.section)} | {markdown(page.topic)} |")
        elapsed = until
    lines.extend(["", "## 全体・セクション・ページの関係", "",
                  "枝は各テーマのつながりを示します。登壇時はページ番号順に進みます。", "",
                  "```mermaid", diagram(tree), "```", ""])
    if len(slides) > len(live):
        lines.extend(["## 補足・参考資料", "", "本編の時間には含めません。", "",
                      "| ページ | タイトル |", "| ---: | :--- |"])
        for number, slide in enumerate(slides[len(live):], len(live) + 1):
            lines.append(f"| {number} | {markdown(slide[2])} |")
        lines.append("")
    return "\n".join(lines)


def validate(story_path, story, blueprint=None):
    """Used by both the CLI and the Blueprint validator."""
    contract = story.get("story_map")
    tree = binding(story_path, contract)
    body = story.get("story")
    require(isinstance(body, dict) and tree.theme == body.get("core_claim"),
            "図の「全体のテーマ」と Story の story.core_claim を照合してください")
    pages = tree.pages
    slides = slide_list(story)
    live_ids = [s[0] for s in slides if s[1] == "live"]
    require(len(pages) == len(live_ids), f"図は{len(pages)}枚、本編は{len(live_ids)}枚です。1ページ1ノードにしてください")
    for page, key in zip(pages, live_ids):
        require(page.key == key, f"p.{page.number} の図は {page.key}、Story は {key} です。投影順を確認してください")
    if blueprint is not None:
        require(blueprint.get("story_map") == contract, "Blueprint の story_map が Story と異なります")
        compare(slides, slide_list(blueprint), "Blueprint")
        require(isinstance(story.get("project"), dict) and isinstance(blueprint.get("project"), dict),
                "Story と Blueprint に project が必要です")
        for key in ("duration_minutes", "time_budget", "title"):
            require(blueprint["project"].get(key) == story["project"].get(key),
                    f"Blueprint の project.{key} が Story と異なります")
    content = publish(story.get("project"), tree, slides)
    return slides, content


def check(args):
    story = load(args.story)
    blueprint = load(args.blueprint) if args.blueprint else None
    if ("story_map" not in story and "story_map" not in (blueprint or {})
            and args.command == "check" and not args.require_contract):
        print("SKIP: story_map 未導入の既存資料")
        return
    if args.blueprint:
        require(args.blueprint.parent.resolve() == args.story.parent.resolve(),
                "Blueprint は同じパートの Story と同じ場所に置いてください")
        if "source_story" in blueprint:
            require((args.blueprint.parent / str(blueprint["source_story"])).resolve() == args.story.resolve(),
                    "Blueprint の source_story が別の Story を参照しています")
    slides, content = validate(args.story, story, blueprint)
    if args.html:
        deck = Deck()
        deck.feed(read(args.html))
        deck.close()
        compare(slides, deck.slides, "HTML")
    if args.command == "export":
        require(args.out.suffix == ".md" and args.out.resolve() not in {
            p.resolve() for p in (args.story, args.blueprint, args.html)}, "出力先は別の .md にしてください")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(content, encoding="utf-8", newline="\n")
        print(args.out)
    else:
        if args.published:
            require(read(args.published) == content, "配布用 story.md が最新の図・ページ・時間と一致しません")
        if args.zip:
            with zipfile.ZipFile(args.zip) as archive:
                require(archive.namelist().count("story.md") == 1 and
                        archive.read("story.md") == args.published.read_bytes(),
                        "ZIP 直下の story.md が欠落・重複、または配布版と不一致です")
                if args.html:
                    require(archive.namelist().count("index.html") == 1 and
                            archive.read("index.html") == args.html.read_bytes(),
                            "ZIP 直下の index.html が欠落・重複、または配布版と不一致です")
    live = [s for s in slides if s[1] == "live"]
    print(f"OK: 本編{len(live)}枚、{clock(sum(int(s[3]) for s in live))}")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    plan = commands.add_parser("plan", help="全体・セクション・ページのテーマと投影順を確認")
    plan.add_argument("--map", type=Path, required=True)
    verify = commands.add_parser("check", help="作業用ファイルと配布物を照合")
    export = commands.add_parser("export", help="完成HTMLと設計を照合してMarkdownを出力")
    for command in (verify, export):
        command.add_argument("--story", type=Path, required=True)
        command.add_argument("--blueprint", type=Path, required=command == export)
        command.add_argument("--html", type=Path, required=command == export)
    verify.add_argument("--published", type=Path)
    verify.add_argument("--zip", type=Path)
    verify.add_argument("--require-contract", action="store_true")
    export.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)
    if args.command == "check" and args.zip and not args.published:
        parser.error("--zip と --published は併用してください")
    try:
        if args.command == "plan":
            text = read(args.map)
            print(diagram(parse(text)))
            print(f"content_sha256: {digest(text)}")
        else:
            check(args)
        return 0
    except (OSError, ValueError, yaml.YAMLError, zipfile.BadZipFile) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
