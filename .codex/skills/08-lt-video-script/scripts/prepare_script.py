#!/usr/bin/env python3
"""Match the published 01 story outline with the 04 deck's live notes."""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re


class Slides(HTMLParser):
    def __init__(self):
        super().__init__()
        self.pages = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if (tag == "section" and "slide" in fields.get("class", "").split()
                and fields.get("data-delivery-scope") == "live"):
            self.pages.append({
                "slideId": fields.get("data-slide-id", ""),
                "slideTitle": fields.get("data-title", ""),
                "notes": fields.get("data-spoken-note", ""),
            })


def unescape(text):
    return re.sub(r"\\([\\*_{}#<>\[\]~|`])", r"\1", text.strip())


def rows(section, columns):
    # The publisher escapes Markdown punctuation and uses a space around delimiters.
    for line in section.splitlines():
        if re.match(r"^\| \d", line):
            cells = [unescape(c) for c in line.strip("|").split(" | ")]
            if len(cells) != columns or not all(cells):
                raise ValueError(f"進行表の記載を確認してください。{line}")
            yield cells


def collect(story, html):
    sections = {}
    for name, content in re.findall(r"^## (.+?)\n([\s\S]*?)(?=^## |\Z)", story, re.M):
        sections[name] = content.strip()
    theme = unescape(sections.get("全体のテーマ", ""))
    if not theme:
        raise ValueError("story.md の全体のテーマを確認してください。")
    pages = list(rows(sections.get("ページごとの進行表", ""), 5))
    groups = {}
    for span, name, message in rows(sections.get("セクションごとのテーマ", ""), 3):
        lo, _, hi = span.partition("〜")
        first, last = int(lo), int(hi or lo)
        if first != len(groups) + 1 or not first <= last <= len(pages):
            raise ValueError(f"セクション {span} の範囲が不正です。")
        groups.update({n: (name, message) for n in range(first, last + 1)})
    deck = Slides()
    deck.feed(html)
    deck.close()
    if not pages or len(pages) != len(deck.pages) or len(pages) != len(groups):
        raise ValueError("進行表、セクション表、HTML の本編枚数が一致しません。")
    result = {"theme": theme, "pages": []}
    seen = set()
    for number, (row, slide) in enumerate(zip(pages, deck.pages), 1):
        page, _, _, section, topic = row
        group, message = groups[number]
        if int(page) != number or group != section:
            raise ValueError(f"{number}ページの順序またはセクションが不一致です。")
        if not slide["slideId"] or slide["slideId"] in seen:
            raise ValueError(f"{number}ページのスライドIDが未指定または重複しています。")
        seen.add(slide["slideId"])
        result["pages"].append({
            "page": number, "section": section, "sectionTheme": message, "theme": topic, **slide
        })
    return result


def nekomiya_draft(source):
    """Seed the two fixed introductions. Leave the lesson to the scriptwriter."""
    preset = Path(__file__).resolve().parents[1] / "assets/nekomiya.json"
    draft = json.loads(preset.read_text("utf-8-sig"))
    opening = draft.pop("introductions")
    pages = source["pages"]
    draft.update(title=pages[0]["slideTitle"] or pages[0]["theme"],
                 theme=source["theme"], series="スライド解説", pages=[])
    for p in pages:
        draft["pages"].append(dict(page=p["page"], chapter=p["section"],
                                   title=p["slideTitle"] or p["theme"], theme=p["theme"],
                                   cues=opening if p["page"] == 1 else []))
    return draft


def prepare(work, source, nekomiya=False):
    work.mkdir(parents=True, exist_ok=True)
    if nekomiya:
        script = work / "script.json"
        draft = nekomiya_draft(source)
        try:
            with script.open("x", encoding="utf8") as stream:
                stream.write(json.dumps(draft, ensure_ascii=False, indent=2) + "\n")
        except FileExistsError as exc:
            raise ValueError(f"{script} は既存の台本です。新規作成には別の作業先を選んでください。") from exc
        print(f"猫宮姉妹の自己紹介を設定しました。{script} の各ページに本編の会話を追加してください。")
    out = work / "source.json"
    out.write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", "utf8")
    return out


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("work", type=Path)
    cli.add_argument("--story", type=Path, default=Path("output/story.md"))
    cli.add_argument("--html", type=Path, default=Path("output/index.html"))
    cli.add_argument("--nekomiya", action="store_true", help="猫宮姉妹の自己紹介入り台本を新規作成")
    args = cli.parse_args()
    try:
        source = collect(args.story.read_text("utf-8-sig"), args.html.read_text("utf-8-sig"))
        out = prepare(args.work, source, args.nekomiya)
        print(f"OK {len(source['pages'])} pages, {out}")
    except (ValueError, OSError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
