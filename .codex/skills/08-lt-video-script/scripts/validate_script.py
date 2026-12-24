#!/usr/bin/env python3
"""Validate video script, source binding and slide dimensions before synthesis."""
import argparse
import json
from pathlib import Path
import re
import struct


WIDTH, HEIGHT = 1632, 918
SISTERS = ("kohaku", "kohaku-long")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text(value, label):
    require(isinstance(value, str) and value.strip() and len(value.splitlines()) == 1
            and "\n" not in value and "\r" not in value, f"{label} は空でない1行にしてください。")


def read_json(path):
    def pairs(entries):
        result = {}
        for key, item in entries:
            require(key not in result, f"{path} に同じキーがあります。{key}")
            result[key] = item
        return result
    return json.loads(path.read_text("utf-8-sig"), object_pairs_hook=pairs)


def check_png(path):
    with path.open("rb") as stream:
        head = stream.read(24)
    require(head[:16] == b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR" and len(head) == 24
            and struct.unpack(">II", head[16:]) == (WIDTH, HEIGHT),
            f"{path} は {WIDTH}×{HEIGHT} のPNGにしてください。")


def check_cue(cue, position, ids):
    require(isinstance(cue, dict), f"{position} の形式が不正です。")
    key = cue.get("id")
    require(isinstance(key, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", key),
            f"{position} の id は英数字で始め、英数字と - _ を使ってください。")
    require(key.lower() not in ids, f"{position} の id が重複しています。{key}")
    ids.add(key.lower())
    if cue.get("text") == "":
        hold = cue.get("holdSec")
        require(type(hold) in (int, float) and 0 < hold < 3600 and not cue.get("reading"),
                f"{key} の無音区間には 0 より大きく 3600 未満の holdSec を指定し、読みを外してください。")
    else:
        text(cue.get("text"), f"{key} text")
        require(len(cue["text"]) <= 64, f"{key} の字幕は64文字以内に分けてください。")
        if "reading" in cue:
            text(cue["reading"], f"{key} reading")
        require("holdSec" not in cue, f"{key} の holdSec は無音区間専用です。")
    require(cue.get("pose", "rest") in ("rest", "wave", "think", "point"),
            f"{key} の pose を確認してください。")
    box = cue.get("focus")
    if box is not None:
        require(isinstance(box, list) and len(box) == 4
                and all(type(n) in (int, float) and 0 <= n <= max(WIDTH, HEIGHT) for n in box),
                f"{key} focus は [左, 上, 幅, 高さ] です。")
        x, y, w, h = box
        require(w > 0 and h > 0 and x + w <= WIDTH and y + h <= HEIGHT,
                f"{key} focus が空またはスライドの範囲外です。")


def check_nekomiya(script, full):
    opening = (("intro-tsukino", "kohaku-long", "月乃"), ("intro-hoshino", "kohaku", "星乃"))
    cues = [cue for page in script["pages"] for cue in page["cues"]]
    reserved = {row[0] for row in opening}
    if not full and not any(c["id"].lower() in reserved for c in cues):
        return
    first = script["pages"][0]["cues"]
    require(len(first) >= 2, "猫宮姉妹の自己紹介2件は1ページ目の先頭に置いてください。")
    for cue, (cid, guide, name) in zip(first, opening):
        require(cue["id"] == cid and cue.get("guide", script.get("guide")) == guide,
                f"猫宮姉妹の自己紹介は月乃、星乃の順です。{cid} の guide は {guide} です。")
        require(name in cue["text"] and cue.get("focus") is None,
                f"{cid} では {name} と名乗り、自己紹介画面に強調枠を付けないでください。")
    if full:
        speakers = {c.get("guide", script.get("guide")) for c in cues[2:] if c["text"]}
        require(speakers == set(SISTERS), "自己紹介の後の本編に、星乃と月乃の両方のセリフを入れてください。")


def validate(work, script_path=None, *, nekomiya=False, script_only=False):
    script = read_json(script_path or work / "script.json")
    require(isinstance(script, dict), "台本の形式を確認してください。")
    guides = ("cat", "girl", "ruby", *SISTERS)
    require(script.get("guide", "cat") in guides, f"案内役 guide は {'、'.join(guides)} のいずれかを指定してください。")
    fps = script.get("fps")
    require(type(fps) is int and fps > 0 and 48000 % fps == 0, "fps は 48000 の約数にしてください。")
    text(script.get("theme"), "全体のテーマ")
    pages = script.get("pages")
    require(isinstance(pages, list) and pages, "pages が空です。")
    original = work / "source.json"
    source = read_json(original) if original.exists() else None
    if source is not None:
        require(isinstance(source, dict) and source.get("theme") == script["theme"]
                and isinstance(source.get("pages"), list) and len(source["pages"]) == len(pages),
                "全体のテーマまたはページ数が source.json と一致しません。")
    ids = set()
    for n, page in enumerate(pages, 1):
        require(isinstance(page, dict) and type(page.get("page")) is int and page["page"] == n,
                f"台本の {n} ページ目が抜けたか順番が異なります。")
        for field in ("chapter", "title", "theme"):
            text(page.get(field), f"{n} ページの {field}")
        if source is not None:
            expected = source["pages"][n - 1]
            require(isinstance(expected, dict) and expected.get("page") == n
                    and expected.get("theme") == page["theme"],
                    f"{n} ページのテーマが source.json と一致しません。")
        if not script_only:
            check_png(work / "public" / "slides" / f"{n:02}.png")
        cues = page.get("cues")
        require(isinstance(cues, list) and cues, f"{n} ページにセリフがありません。")
        for i, cue in enumerate(cues, 1):
            check_cue(cue, f"{n}ページの{i}件目", ids)
            if "guide" in cue:
                require(script.get("guide") in SISTERS and cue["guide"] in SISTERS,
                        f"{cue['id']} の案内役を切り替える場合は台本とセリフの guide に kohaku または kohaku-long を指定してください。")
    check_nekomiya(script, nekomiya)
    return len(pages), len(ids)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("work", type=Path)
    cli.add_argument("--script", type=Path, help="別名で保存した編集案を検査")
    cli.add_argument("--nekomiya", action="store_true", help="猫宮姉妹の自己紹介と本編の配役も検査")
    cli.add_argument("--script-only", action="store_true", help="撮影前に台本を検査し、画像ファイルの検査だけを省く")
    args = cli.parse_args()
    try:
        pages, cues = validate(args.work, args.script, nekomiya=args.nekomiya, script_only=args.script_only)
    except (OSError, ValueError) as exc:
        cli.error(str(exc))
    print(f"OK {pages} pages, {cues} cues" + (" (script only)" if args.script_only else ""))


if __name__ == "__main__":
    main()
