#!/usr/bin/env python3
"""Change one narration cue and validate the staged script before replacement."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile


def unique_fields(entries):
    fields = dict(entries)
    if len(fields) != len(entries):
        raise ValueError("台本のJSONに同名の項目が複数あります。")
    return fields


def change(script, cue_id, *, text=None, reading=None, read_text=False, pose=None):
    cues = [c for page in script["pages"] for c in page["cues"]
            if c["id"].casefold() == cue_id.casefold()]
    if len(cues) != 1 or cues[0]["id"] != cue_id:
        raise ValueError(f"発話 ID が一意に特定できません。{cue_id}")
    cue = cues[0]
    if text is None and reading is None and not read_text and pose is None:
        raise ValueError("変更する項目を指定してください。")
    for value in (text, reading):
        if value is not None and (not value.strip() or len(value.splitlines(True)) != 1
                                  or value != value.strip()):
            raise ValueError("字幕と読みには前後の空白や改行のない発話全文を指定してください。")
    if not cue["text"] and (text is not None or reading is not None or read_text):
        raise ValueError("無音区間から発話への変更は08で行ってください。")
    before = dict(cue)
    if text is not None and text != cue["text"]:
        cue.setdefault("reading", cue["text"])
        cue["text"] = text
    if read_text:
        cue.pop("reading", None)
    elif reading is not None:
        cue["reading"] = reading
    if pose is not None:
        cue["pose"] = pose
    return before, cue


def save(work, original, updated):
    """Stage and validate in the same directory. Keep content-addressed originals."""
    path = work / "script.json"
    validator = Path(__file__).resolve().parents[2] / "08-lt-video-script/scripts/validate_script.py"
    with tempfile.NamedTemporaryFile(dir=work, prefix="script-", suffix=".json", delete=False) as tmp:
        staged = Path(tmp.name)
    try:
        staged.write_bytes((json.dumps(updated, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode())
        subprocess.run([sys.executable, "-B", "-X", "utf8", str(validator), str(work),
                        "--script", str(staged)], check=True)
        backup = work / "history" / f"script-{hashlib.sha256(original).hexdigest()}.json"
        backup.parent.mkdir(exist_ok=True)
        if not backup.exists():
            with backup.open("xb") as f:
                f.write(original)
        if backup.read_bytes() != original:
            raise ValueError("バックアップを検証できませんでした。")
        if path.is_symlink() or path.read_bytes() != original:
            raise ValueError("作業中に台本が変更されました。差分を確認してください。")
        staged.replace(path)
        return backup
    finally:
        staged.unlink(missing_ok=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("work", type=Path)
    p.add_argument("id", help="script.json の発話ID")
    p.add_argument("--text", help="表示文だけを変更する")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--reading", help="音声用の発話全文")
    g.add_argument("--read-text", action="store_true", help="字幕をそのまま読む")
    p.add_argument("--pose", choices=["rest", "point", "think", "wave"])
    p.add_argument("--apply", action="store_true", help="検証後に台本を更新する")
    args = p.parse_args()
    try:
        original = (args.work / "script.json").read_bytes()
        script = json.loads(original, object_pairs_hook=unique_fields)
        before, after = change(script, args.id, text=args.text, reading=args.reading,
                               read_text=args.read_text, pose=args.pose)
        print(json.dumps({"before": before, "after": after}, indent=2, ensure_ascii=False))
        if before == after:
            print("変更なし")
        elif args.apply:
            print("更新前の台本", save(args.work, original, script))
            print("台本を更新しました。09でタイムラインを更新し、10で再出力し、11で検証してください。")
        else:
            print("プレビューのみ。変更には --apply を追加してください。")
    except (ValueError, AttributeError, KeyError, OSError, TypeError, subprocess.CalledProcessError) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
