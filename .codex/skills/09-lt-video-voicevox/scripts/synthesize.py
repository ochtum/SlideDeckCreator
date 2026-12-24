"""Turn script.json into a VOICEVOX narration and a frame-aligned timeline."""
import argparse
import array
from contextlib import contextmanager
import hashlib
import io
import json
import math
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlencode
from urllib.request import build_opener, ProxyHandler, Request
import wave

RATE = 48_000
GUIDE_VOICES = {"kohaku": (58, "猫使ビィ"), "kohaku-long": (8, "春日部つむぎ")}


class Voicevox:
    def __init__(self, port):
        self.url = f"http://127.0.0.1:{port}/"
        self.client = build_opener(ProxyHandler({}))

    def call(self, path, body=None, *, timeout=120, **params):
        url = self.url + path + ("?" + urlencode(params) if params else "")
        data = None if body is None else json.dumps(body).encode("utf-8")
        req = Request(url, data, headers={"Content-Type": "application/json"})
        with self.client.open(req, timeout=timeout) as response:
            data = response.read()
        return data if path == "synthesis" else json.loads(data)


@contextmanager
def engine(executable=None, port=None):
    """Connect to an explicit port or start one private process for this job."""
    if port:
        yield Voicevox(port)
        return
    if not executable and os.name == "nt":
        root = Path(os.environ["APPDATA"]) / "VOICEVOX" / "vvpp-engines"
        candidates = list(root.glob("VOICEVOX_Engine+*/run.exe"))
        if len(candidates) == 1:
            executable = candidates[0]
    if not executable:
        raise ValueError("Specify --engine PATH to the engine executable or --port PORT.")
    executable = Path(executable).resolve(strict=True)
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    client = Voicevox(port)
    command = [str(executable), "--host", "127.0.0.1", "--port", str(port),
               "--cpu_num_threads", "4", "--disable_mutable_api"]
    with subprocess.Popen(command, cwd=executable.parent,
                          creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) as proc:
        try:
            deadline = time.monotonic() + 60
            while time.monotonic() < deadline:
                if proc.poll() is not None:
                    raise RuntimeError(f"VOICEVOX Engine failed to start ({proc.returncode}).")
                try:
                    client.call("version", timeout=1)
                    break
                except OSError:
                    time.sleep(.25)
            else:
                raise TimeoutError("VOICEVOX Engine did not start within 60s.")
            yield client
        finally:
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()


def identify(client, speaker):
    version = client.call("version")
    for voice in client.call("speakers"):
        for style in voice["styles"]:
            if style["id"] == speaker and style.get("type", "talk") in ("talk", "streaming_talk"):
                return {"engine": version, "speaker": speaker, "name": voice["name"],
                        "style": style["name"], "version": voice["version"]}
    raise ValueError(f"No talk style with ID {speaker} in this engine.")


def guide_cast(script):
    """Validate the complete cast before synthesizing any lines."""
    default = script.get("guide")
    if not isinstance(default, str) or default not in GUIDE_VOICES:
        raise ValueError("Specify --speaker or set the script guide to kohaku or kohaku-long.")
    cast = {}
    for page in script["pages"]:
        for cue in page["cues"]:
            guide = cue.get("guide", default)
            if not isinstance(guide, str) or guide not in GUIDE_VOICES:
                raise ValueError(f"{cue['id']}: no default voice for guide {guide!r}.")
            if cue["text"].strip():
                cast[guide] = GUIDE_VOICES[guide]
    # A silent hold must not add a speaker to a mixed script's credits.
    return cast or {default: GUIDE_VOICES[default]}


def resolve_voices(client, script, speaker):
    if speaker is not None:
        return {None: identify(client, speaker)}
    voices = {}
    for guide, (style_id, expected_name) in guide_cast(script).items():
        voice = identify(client, style_id)
        if (voice["name"], voice["style"]) != (expected_name, "ノーマル"):
            raise ValueError(f"{guide}: expected {expected_name} (ノーマル, {style_id}), "
                             f"got {voice['name']} ({voice['style']}).")
        voices[guide] = voice
    return voices


def pcm(data):
    with wave.open(io.BytesIO(data), "rb") as wav:
        if wav.getparams()[:3] != (1, 2, RATE):
            raise ValueError(f"Expected 48 kHz mono 16-bit audio. Got {wav.getparams()}.")
        buf = wav.readframes(wav.getnframes())
        if len(buf) != 2 * wav.getnframes() or not buf.strip(b"\0"):
            raise ValueError("Empty, silent or incomplete voice clip.")
        return buf


def delivery_settings(script, cue, speed):
    """Apply per-cue overrides before hashing the exact engine query."""
    rules = {"speedFactor": (0.5, 2), "pitchScale": (-.15, .15),
             "intonationScale": (0, 2), "prePhonemeLength": (0, 1.5),
             "postPhonemeLength": (0, 1.5)}
    values = dict(prePhonemeLength=.14, postPhonemeLength=.21, intonationScale=1.03)
    for source in (script, cue):
        opts = source.get("delivery", {})
        if not isinstance(opts, dict):
            raise ValueError(f"{cue['id']}: delivery must be an object")
        for key, value in opts.items():
            if key not in rules or type(value) not in (int, float) or not rules[key][0] <= value <= rules[key][1]:
                raise ValueError(f"{cue['id']}: invalid delivery option {key}={value}")
            values[key] = value
    values["speedScale"] = round(speed * values.pop("speedFactor", 1), 6)
    if not .5 <= values["speedScale"] <= 2:
        raise ValueError(f"{cue['id']}: invalid final speed")
    return values


def speak(client, voice, reading, settings, cache):
    speaker = voice["speaker"]
    query = client.call("audio_query", {}, speaker=speaker, text=reading)
    query.update(outputSamplingRate=RATE, outputStereo=False, **settings)
    # The query includes the engine's actual language analysis and dictionary changes.
    key = hashlib.sha256(json.dumps([voice, reading, query], sort_keys=True).encode()).hexdigest()
    path = cache / f"{key}.wav"
    if path.exists():
        try:
            return pcm(path.read_bytes()), query.get("kana"), key, True
        except (ValueError, EOFError, wave.Error):
            pass
    wav = client.call("synthesis", query, speaker=speaker)
    buf = pcm(wav)
    with tempfile.NamedTemporaryFile(dir=cache, delete=False) as tmp:
        tmp.write(wav)
    Path(tmp.name).replace(path)
    return buf, query.get("kana"), key, False

def validate(script):
    fps = script["fps"]
    if type(fps) is not int or fps < 1 or RATE % fps:
        raise ValueError(f"Use an integer fps dividing {RATE} (e.g. 24, 25, 30 or 60).")
    seen = set()
    prev = 0
    for page in script["pages"]:
        if page["page"] <= prev or not page["cues"]:
            raise ValueError(f"Expected a nonempty page after {prev}.")
        prev = page["page"]
        for cue in page["cues"]:
            cid = cue["id"]
            if not cid or cid in seen:
                raise ValueError(f"Missing or duplicate cue ID {cid}.")
            seen.add(cid)
            if not cue["text"].strip() and not (0 < cue.get("holdSec", 0) < 3600):
                raise ValueError(f"{cid}: specify holdSec for a silent cue.")
            if "pauseSec" in cue:
                pause = cue["pauseSec"]
                if not cue["text"].strip() or type(pause) not in (int, float) or not 0 <= pause <= 60:
                    raise ValueError(f"{cid}: pauseSec must be 0–60 seconds after spoken text.")
    if not seen:
        raise ValueError("No cues in script.")


def animate(data, samples_per_frame):
    """One quantized mouth shape per video frame, normalized across the utterance."""
    samples = array.array("h", data)
    if sys.byteorder != "little":
        samples.byteswap()
    levels = [math.sqrt(sum(x*x for x in samples[i:i + samples_per_frame]) / samples_per_frame)
              for i in range(0, len(samples), samples_per_frame)]
    ref = max(1, sorted(levels)[int(.87 * len(levels))])
    return [round(4 * min(1, max(0, (20 * math.log10(max(.00001, r/ref)) + 23) / 26)))
            if r > 30 else 0 for r in levels]


def normalize(src, dst):
    """Apply fixed gain; keep quiet pauses and protect peaks with a short limiter."""
    base = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", str(src)]
    meter = subprocess.run([*base, "-af", "ebur128=framelog=verbose", "-f", "null", "-"],
                           stderr=subprocess.PIPE, check=True).stderr.decode("utf8", "replace")
    loudness = float(re.findall(r"I:\s+([-\d.]+) LUFS", meter)[-1])
    gain = -18.5 - loudness
    filt = f"volume={gain:.2f}dB,alimiter=limit=0.79:attack=5:release=80:level=0:latency=1"
    subprocess.run([*base, "-loglevel", "error", "-af", filt, "-c:a", "pcm_s16le", str(dst)],
                   check=True)


def spoken_text(cue, named):
    """Respect deliberate readings. Supply the cast's readings only in their own videos."""
    reading = (cue.get("reading") or "").strip()
    if reading:
        return reading
    text = cue["text"]
    if named:
        for name, sound in (("猫宮", "ネコミヤ"), ("月乃", "ツキノ"), ("星乃", "ホシノ"), ("つき姉", "つきねえ")):
            text = text.replace(name, sound)
    return text


def build(work, client, speaker=None, speed=1.0):
    source = (work / "script.json").read_bytes()
    script = json.loads(source)
    validate(script)
    opening = script["pages"][0]["cues"][:2]
    named = [c["id"] for c in opening] == ["intro-tsukino", "intro-hoshino"]
    if named and (speaker is not None or
                  [c.get("guide", script.get("guide")) for c in opening] != ["kohaku-long", "kohaku"]):
        raise ValueError("猫宮姉妹の自己紹介は月乃、星乃の順に設定し、--speaker を省いてください。")
    settings = {cue["id"]: delivery_settings(script, cue, speed)
                for page in script["pages"] for cue in page["cues"] if cue["text"].strip()}
    voices = resolve_voices(client, script, speaker)
    cache = work / "voice-cache"
    cache.mkdir(exist_ok=True)
    fps = script["fps"]
    spf = RATE // fps
    mouth, items, audit = [], [], []
    new = 0
    for voice in voices.values():
        print(f"VOICEVOX {voice['name']} ({voice['style']}, {voice['speaker']}), speed {speed}", flush=True)
    with tempfile.TemporaryDirectory(dir=work) as stage:
        stage = Path(stage)
        raw, wavout = stage / "raw.wav", stage / "narration.wav"
        with wave.open(str(raw), "wb") as wav:
            wav.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            for p, page in enumerate(script["pages"]):
                for i, cue in enumerate(page["cues"]):
                    cid = cue["id"]
                    guide = cue.get("guide", script.get("guide")) if speaker is None else None
                    if cue["text"].strip():
                        voice = voices[guide]
                        reading = spoken_text(cue, named)
                        buf, kana, key, hit = speak(client, voice, reading, settings[cid], cache)
                        new += int(not hit)
                        last = i == len(page["cues"]) - 1
                        pause = cue.get("pauseSec", .08 if not last else .45 if p < len(script["pages"]) - 1 else 1.5)
                        audit.append(dict(id=cid, speaker=voice["speaker"], reading=reading, kana=kana, key=key,
                                          seconds=round(len(buf) / 2 / RATE, 4),
                                          delivery=settings[cid], pauseSec=pause))
                        length = math.ceil((len(buf)//2 + pause*RATE) / spf)
                        mouths = animate(buf, spf)
                    else:
                        buf, mouths = b"", []
                        length = max(1, round(cue["holdSec"] * fps))
                    start = len(mouth)
                    mouth.extend(mouths + [0] * (length - len(mouths)))
                    wav.writeframesraw(buf.ljust(2 * spf * length, b"\0"))
                    item = {k: page[k] for k in ("page", "title", "chapter", "theme")}
                    item.update({"id": cid, "text": cue["text"], "pose": cue.get("pose", "rest"),
                                 "focus": cue.get("focus"), "from": start, "to": len(mouth)})
                    if guide is not None:
                        item["guide"] = guide
                        if cue["text"].strip():
                            item["speaker"] = voices[guide]["speaker"]
                    items.append(item)
                if p % 5 == 0:
                    print(f"Page {page['page']}, {len(items)} cues, {new} new", flush=True)
        if audit:
            normalize(raw, wavout)
        else:
            raw.replace(wavout)
        with wave.open(str(wavout), "rb") as wav:
            if wav.getnframes() != spf * len(mouth):
                raise ValueError("Narration duration changed during loudness processing.")
        if source != (work / "script.json").read_bytes():
            raise ValueError("Script changed while building. Run synthesis again to reuse the cache.")
        credit = "　".join("VOICEVOX:" + v["name"] for v in voices.values())
        timeline = dict(fps=fps, frames=len(mouth), mouth=mouth, items=items,
                        voice=next(iter(voices.values())), speed=speed, credit=credit,
                        scriptSha256=hashlib.sha256(source).hexdigest())
        if len(voices) > 1:
            timeline["voices"] = list(voices.values())
        for name, data in [("timeline.json", timeline), ("pronunciation.json", audit)]:
            (stage / name).write_text(json.dumps(data, ensure_ascii=False, indent=2), "utf8")
        public = work / "public"
        public.mkdir(exist_ok=True)
        (stage / "pronunciation.json").replace(work / "pronunciation.json")
        wavout.replace(public / "narration.wav")
        (stage / "timeline.json").replace(public / "timeline.json")
    print(f"{len(mouth)} frames at {fps} fps, {len(mouth)/fps:.3f} s, {new} new, {len(audit)-new} reused")
    return timeline


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path, help="Directory containing script.json")
    parser.add_argument("--speaker", type=int, help="Override all voices; otherwise use kohaku or kohaku-long defaults")
    parser.add_argument("--speed", type=float, default=1.0)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--port", type=int, help="Use a running engine on 127.0.0.1")
    group.add_argument("--engine", type=Path, help="Start this VOICEVOX Engine executable")
    args = parser.parse_args()
    if not .5 <= args.speed <= 2:
        parser.error("Choose --speed between 0.5 and 2.")
    if not (args.work / "script.json").is_file():
        parser.error("script.json is missing.")
    if args.speaker is None:
        try:
            guide_cast(json.loads((args.work / "script.json").read_bytes()))
        except ValueError as error:
            parser.error(str(error))
    with engine(args.engine, args.port) as client:
        build(args.work, client, args.speaker, args.speed)


if __name__ == "__main__":
    main()
