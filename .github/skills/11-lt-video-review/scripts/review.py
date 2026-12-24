#!/usr/bin/env python3
"""Check the 08–10 script, timeline, edited SRT and rendered MP4 as one release."""
import argparse
from fractions import Fraction
import hashlib
from itertools import groupby
import json
from pathlib import Path
import re
import subprocess
import sys
import wave


VOICES = {"kohaku": (58, "猫使ビィ"), "kohaku-long": (8, "春日部つむぎ")}
NEKOMIYA = {
    "kohaku-long": ("intro-tsukino", "月乃", "つきの", "姉"),
    "kohaku": ("intro-hoshino", "星乃", "ほしの", "妹"),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_introductions(script, cues):
    """Only the two reserved introductions activate the named edition."""
    ids = [intro for intro, *_ in NEKOMIYA.values()]
    if not any(cue["id"].casefold() in ids for _, cue in cues):
        return False
    first = script["pages"][0]["cues"][:2]
    require([c["id"] for c in first] == ids,
            "猫宮姉妹の自己紹介は1ページの冒頭に intro-tsukino、intro-hoshino の順で入れてください。")
    for cue, (guide, (_, name, _, _)) in zip(first, NEKOMIYA.items()):
        require(cue.get("guide", script.get("guide")) == guide and name in cue["text"],
                f"{cue['id']} の話し手と自己紹介の名前は {name} に揃えてください。")
        require(cue.get("focus") is None, f"{cue['id']} の自己紹介に強調枠が重なります。")
    return True


def validate_timeline(script_bytes, timeline):
    script = json.loads(script_bytes)
    fps, frames, items = timeline["fps"], timeline["frames"], timeline["items"]
    require(digest(script_bytes) == timeline["scriptSha256"], "台本が更新されています。09を再実行してください。")
    require(fps == script["fps"] and fps > 0 and frames > 0, "fps または全体の長さが不正です。")
    mouth = timeline["mouth"]
    require(len(mouth) == frames and all(type(v) is int and 0 <= v <= 4 for v in mouth),
            "口の状態は全フレーム分の 0〜4 が必要です。")
    cues = [(p, c) for p in script["pages"] for c in p["cues"]]
    require(items and len(items) == len(cues), "発話数が異なります。")
    previous = 0
    seen = set()
    chapters = []
    named = check_introductions(script, cues)
    paired = any("guide" in item or "speaker" in item for item in items)
    require(not named or paired, "猫宮姉妹の話者情報がありません。09で --speaker を外してください。")
    used = {}
    for (page, cue), item in zip(cues, items):
        cid = cue["id"]
        require(cid.casefold() not in seen, f"発話 ID の重複 {cid}")
        seen.add(cid.casefold())
        for key in ("page", "title", "chapter", "theme"):
            require(item[key] == page[key], f"{cid} の {key} が台本と異なります。")
        for key in ("id", "text", "focus", "pose"):
            if key in cue:
                require(item.get(key) == cue[key], f"{cid} の {key} が台本と異なります。")
        if paired:
            guide = cue.get("guide", script.get("guide"))
            require(guide in VOICES and item.get("guide") == guide, f"{cid} の案内役が台本と異なります。")
            if cue["text"].strip():
                speaker, name = VOICES[guide]
                require(item.get("speaker") == speaker, f"{cid} の話者は {name} です。")
                used[speaker] = name
        start, end = item["from"], item["to"]
        require(type(start) is int and type(end) is int and start == previous < end <= frames,
                f"{cid} のフレームに空白、重複、または範囲外の値があります。")
        require(bool(item["text"]) == any(mouth[start:end]),
                f"{cid} の発話の有無と口の動きが合いません。")
        if not chapters or chapters[-1][0] != item["chapter"]:
            chapters.append((item["chapter"], start))
        previous = end
    require(previous == frames, "最終発話の終了フレームが全体の長さと異なります。")
    if used:
        voices = timeline.get("voices", [timeline.get("voice", {})])
        require(len(voices) == len(used) and {v["speaker"]: v["name"] for v in voices} == used,
                "話者の一覧が発話と一致しません。")
        for name in used.values():
            require("VOICEVOX:" + name in timeline.get("credit", ""), f"{name} の音声クレジットがありません。")
    return [(name, start, chapters[i + 1][1] if i + 1 < len(chapters) else frames)
            for i, (name, start) in enumerate(chapters)]


def check_guide(guide, timeline):
    require(timeline["credit"] and timeline["credit"] in guide, "目次に話者のクレジットがありません。")
    items = timeline["items"]
    if items[0]["id"] != "intro-tsukino":
        return
    lines = guide.splitlines()
    for key, (_, name, reading, role) in NEKOMIYA.items():
        label = f"{role}の**{name}**（{reading}）"
        require(any(line.startswith("- " + label) and line.endswith("VOICEVOX:" + VOICES[key][1]) for line in lines),
                f"目次の {name} の続柄、読み方、音声クレジットを確認してください。")
    # export.mjs joins adjacent cues by speaker within each page, then escapes Markdown.
    expected = []
    for (_, key), turn in groupby(items, key=lambda it: (it["page"], it["guide"])):
        text = "".join(it["text"] for it in turn)
        if text:
            escaped = text.replace("<", "&lt;").replace(">", "&gt;")
            escaped = re.sub(r"([\\\[\]*_`])", r"\\\1", escaped)
            expected.append(f"**{NEKOMIYA[key][1]}**　{escaped}")
    require([line for line in lines if line.startswith("**")] == expected,
            "目次の月乃・星乃の話者名またはセリフが台本と一致しません。")


def milliseconds(stamp):
    h, m, s, ms = map(int, re.split("[:,]", stamp))
    require(0 <= m < 60 and 0 <= s < 60 and 0 <= ms < 1000, f"SRT時刻が不正です。{stamp}")
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def check_subtitles(movie, timeline):
    for f in movie.parent.iterdir():
        if f.suffix.lower() in (".srt", ".vtt", ".ass", ".ssa", ".sub", ".idx") and f.is_file():
            require(not f.stem.casefold().startswith(movie.stem.casefold()),
                    f"字幕が重複する可能性があります。{f} を編集用フォルダーに分けてください。")
    srt = movie.parent / "editing" / (movie.stem + ".ja.srt")
    source = srt.read_text("utf-8-sig").strip("\n")
    blocks = source.split("\n\n") if source else []
    spoken = [it for it in timeline["items"] if it["text"]]
    require(len(blocks) == len(spoken), f"編集用 SRT の字幕数が異なります。{srt}")
    previous = 0
    for n, (block, item) in enumerate(zip(blocks, spoken), 1):
        number, period, text = block.split("\n", 2)
        require(number == str(n) and text == item["text"], f"字幕 {n} と台本が一致しません。")
        start, end = map(milliseconds, period.split(" --> "))
        require(previous <= start < end, f"字幕 {n} の時間が重複または逆転しています。")
        for ms, field in ((start, "from"), (end, "to")):
            require(abs(ms - item[field] * 1000 / timeline["fps"]) <= 1,
                    f"字幕 {n} の {field} が発話とずれています。")
        previous = end


def check_media(info, timeline, timeline_hash, chapters):
    fps, frames = timeline["fps"], timeline["frames"]
    require(info["format"].get("tags", {}).get("comment") == f"timeline-sha256={timeline_hash}",
            "動画とタイムラインのハッシュが一致しません。10で再出力してください。")
    video = [s for s in info["streams"] if s["codec_type"] == "video"]
    audio = [s for s in info["streams"] if s["codec_type"] == "audio"]
    require(len(video) == len(audio) == 1, "映像と音声がそれぞれ1トラック必要です。")
    require(not any(s["codec_type"] == "subtitle" for s in info["streams"]),
            "画面の字幕に重なる字幕トラックがあります。")
    require(Fraction(video[0]["r_frame_rate"]) == fps and int(video[0]["nb_frames"]) == frames,
            "映像の fps またはフレーム数が異なります。")
    for stream in (video[0], audio[0], info["format"]):
        tolerance = max(1 / fps, .025) + .002
        require(abs(float(stream.get("start_time", 0))) <= tolerance and
                abs(float(stream["duration"]) - frames / fps) <= tolerance,
                f"{stream.get('codec_type', 'MP4')} の開始時刻または長さが異なります。")
    require(len(info["chapters"]) == len(chapters), "MP4の章数が異なります。")
    for ch, (name, start, end) in zip(info["chapters"], chapters):
        require(ch["tags"]["title"] == name and abs(float(ch["start_time"]) - start / fps) <= .002
                and abs(float(ch["end_time"]) - end / fps) <= .002, f"章名または時刻が異なります。{name}")


def check_silence(log, timeline):
    fps = timeline["fps"]
    # silencedetect also emits an end time at EOF.
    spans = [(float(a), float(b)) for a, b in re.findall(
        r"silence_start: ([\d.e+-]+).*?silence_end: ([\d.e+-]+)", log, re.S)]
    for item in timeline["items"]:
        if not item["text"]:
            continue
        start, end = item["from"] / fps, item["to"] / fps
        for a, b in spans:
            overlap = min(end, b) - max(start, a)
            require(overlap < .95 * (end - start), f"{item['id']} はほぼ無音です。{start:.2f} 秒")
            if overlap >= 2:
                print(f"WARN {item['id']} の無音 {overlap:.2f} 秒を試聴してください。")


def review(work, movie, samples):
    public = work / "public"
    raw = (public / "timeline.json").read_bytes()
    timeline = json.loads(raw)
    chapters = validate_timeline((work / "script.json").read_bytes(), timeline)
    fps, frames = timeline["fps"], timeline["frames"]
    with wave.open(str(public / "narration.wav"), "rb") as wav:
        require(abs(wav.getnframes() - frames * wav.getframerate() / fps) <= 1,
                "音声素材の長さがタイムラインと異なります。")
    check_subtitles(movie, timeline)
    guide = movie.with_suffix(".md").read_text("utf-8-sig")
    check_guide(guide, timeline)
    info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_format", "-show_streams",
                                              "-show_chapters", "-of", "json", str(movie)]))
    check_media(info, timeline, digest(raw), chapters)
    ffmpeg = ["ffmpeg", "-nostdin", "-hide_banner", "-xerror", "-nostats"]
    result = subprocess.run([*ffmpeg, "-i", str(movie), "-map", "0:v:0", "-map", "0:a:0",
                             "-af", "silencedetect=noise=-52dB:d=0.35", "-f", "null", "-"],
                            stderr=subprocess.PIPE, encoding="utf-8", errors="replace")
    require(result.returncode == 0, result.stderr[-1200:])
    check_silence(result.stderr, timeline)
    for cid in samples:
        item = next((it for it in timeline["items"] if it["id"] == cid), None)
        require(item is not None, f"発話が見つかりません。{cid}")
        frame = (item["from"] + item["to"]) // 2
        path = work / "review" / f"frame-{frame:07}.png"
        path.parent.mkdir(exist_ok=True)
        subprocess.run([*ffmpeg, "-loglevel", "error", "-y", "-ss", f"{frame / fps:.8f}",
                        "-i", str(movie), "-frames:v", "1", "-update", "1", str(path)], check=True)
        print(cid, path)
    print(f"PASS {len(chapters)} 章、{len(timeline['items'])} 区間、{frames / fps:.3f} 秒")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    parser.add_argument("movie", type=Path)
    parser.add_argument("--sample", action="append", default=[], metavar="ID")
    args = parser.parse_args()
    try:
        review(args.work, args.movie.resolve(), args.sample)
    except (OSError, ValueError, TypeError, AttributeError, KeyError, EOFError,
            wave.Error, subprocess.CalledProcessError) as error:
        sys.exit(f"FAIL {error}")
