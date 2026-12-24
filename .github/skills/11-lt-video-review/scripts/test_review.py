import json
from pathlib import Path
import tempfile
import unittest

from review import check_guide, check_media, check_silence, check_subtitles, digest, validate_timeline


class Review(unittest.TestCase):
    def setUp(self):
        page = dict(page=1, title="要件", theme="営業に聞く", chapter="要件定義")
        first = dict(id="p01-01", text="期日はいつですか？", pose="think", focus=None)
        last = dict(id="p01-02", text="", holdSec=1, pose="rest", focus=None)
        self.raw = json.dumps(dict(fps=24, pages=[dict(**page, cues=[first, last])])).encode()
        self.t = dict(fps=24, frames=48, mouth=[1] * 24 + [0] * 24, scriptSha256=digest(self.raw),
                      items=[{**page, **first, "from": 0, "to": 24}, {**page, **last, "from": 24, "to": 48}])

    def test_continuous_chapters_and_stale_reading(self):
        self.assertEqual(validate_timeline(self.raw, self.t), [("要件定義", 0, 48)])
        edited = json.loads(self.raw)
        edited["pages"][0]["cues"][0]["reading"] = "きじつはいつですか？"
        with self.assertRaises(ValueError):
            validate_timeline(json.dumps(edited).encode(), self.t)
        self.t["items"][1]["from"] -= 1
        with self.assertRaises(ValueError):
            validate_timeline(self.raw, self.t)

    def test_sister_voice_and_credits(self):
        doc = json.loads(self.raw)
        doc["guide"] = "kohaku"
        doc["pages"][0]["cues"][1]["guide"] = "kohaku-long"
        raw = json.dumps(doc).encode()
        self.t.update(scriptSha256=digest(raw), voice=dict(speaker=58, name="猫使ビィ"),
                      credit="VOICEVOX:猫使ビィ")
        self.t["items"][0].update(guide="kohaku", speaker=58)
        self.t["items"][1].update(guide="kohaku-long")
        validate_timeline(raw, self.t)
        self.t["items"][0]["speaker"] = 8
        with self.assertRaisesRegex(ValueError, "猫使ビィ"):
            validate_timeline(raw, self.t)
        self.t["items"][0]["speaker"] = 58
        self.t["credit"] = "VOICEVOX:春日部つむぎ"
        with self.assertRaisesRegex(ValueError, "クレジット"):
            validate_timeline(raw, self.t)

    def test_dual_caption_and_changed_text(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            movie = base / "movie.mp4"
            srt = base / "editing/movie.ja.srt"
            srt.parent.mkdir()
            srt.write_text("1\n00:00:00,000 --> 00:00:01,000\n期日はいつですか？\n", "utf-8-sig")
            check_subtitles(movie, self.t)
            sidecar = base / "Movie-ja.SRT"
            sidecar.write_bytes(srt.read_bytes())
            with self.assertRaises(ValueError):
                check_subtitles(movie, self.t)
            sidecar.unlink()
            self.t["items"][0]["text"] = "変更前です。"
            with self.assertRaises(ValueError):
                check_subtitles(movie, self.t)

    def test_motion_on_the_wrong_cue(self):
        self.t["mouth"] = [0] * 24 + [3] * 24
        with self.assertRaises(ValueError):
            validate_timeline(self.raw, self.t)

    def test_silence_only_allowed_for_hold(self):
        log = "[silencedetect] silence_start: 1\n[silencedetect] silence_end: 2"
        check_silence(log, self.t)
        with self.assertRaises(ValueError):
            check_silence(log.replace("start: 1", "start: 0"), self.t)

    def test_reject_stale_render_and_subtitle_stream(self):
        info = dict(format=dict(tags=dict(comment="timeline-sha256=sha"), duration="2.000"),
                    streams=[dict(codec_type="video", duration="2", nb_frames="48", r_frame_rate="24/1"),
                             dict(codec_type="audio", duration="2.001")],
                    chapters=[dict(start_time="0", end_time="2", tags=dict(title="要件定義"))])
        chapters = validate_timeline(self.raw, self.t)
        check_media(info, self.t, "sha", chapters)
        with self.assertRaises(ValueError):
            check_media(info, self.t, "new", chapters)
        info["streams"].append(dict(codec_type="subtitle"))
        with self.assertRaises(ValueError):
            check_media(info, self.t, "sha", chapters)


class NamedDialogue(unittest.TestCase):
    def setUp(self):
        self.page = dict(page=1, title="相談", theme="質問する", chapter="はじめに")
        self.cues = [dict(id="intro-tsukino", text="猫宮姉妹の月乃です。"),
                     dict(id="intro-hoshino", text="星乃です！", guide="kohaku"),
                     dict(id="question", text="つき姉、[x_y] < 0？", guide="kohaku")]
        self.t = dict(fps=24, frames=72, mouth=[2]*72,
                      items=[{**self.page, **cue, "guide": cue.get("guide", "kohaku-long"),
                              "speaker": 8 if i == 0 else 58, "from": 24*i, "to": 24*(i+1)}
                             for i, cue in enumerate(self.cues)],
                      voices=[dict(speaker=8, name="春日部つむぎ"), dict(speaker=58, name="猫使ビィ")],
                      credit="VOICEVOX:春日部つむぎ　VOICEVOX:猫使ビィ")
        self.guide = (self.t["credit"] + "\n- 姉の**月乃**（つきの）　解説担当　VOICEVOX:春日部つむぎ\n"
                      "- 妹の**星乃**（ほしの）　質問担当　VOICEVOX:猫使ビィ\n"
                      "**月乃**　猫宮姉妹の月乃です。\n"
                      r"**星乃**　星乃です！つき姉、\[x\_y\] &lt; 0？")

    def validate(self):
        script = dict(fps=24, guide="kohaku-long", pages=[dict(**self.page, cues=self.cues)])
        raw = json.dumps(script).encode()
        self.t["scriptSha256"] = digest(raw)
        return validate_timeline(raw, self.t)

    def test_turn_labels_and_named_credits(self):
        self.assertEqual(self.validate(), [("はじめに", 0, 72)])
        check_guide(self.guide, self.t)
        for old, new in [("質問担当　VOICEVOX:猫使ビィ", "質問担当　VOICEVOX:春日部つむぎ"),
                         ("**月乃**　猫宮", "**星乃**　猫宮"), ("つき姉、", "")]:
            with self.subTest(old=old), self.assertRaisesRegex(ValueError, "目次"):
                check_guide(self.guide.replace(old, new), self.t)
        self.t["items"][-1]["page"] = 2
        check_guide(self.guide.replace("！つき姉", "！\n\n**星乃**　つき姉"), self.t)

    def test_reversed_missing_or_misnamed_introductions(self):
        self.cues.reverse()
        with self.assertRaisesRegex(ValueError, "intro-tsukino"):
            self.validate()
        self.cues.reverse()
        self.cues[1]["id"] = "missing"
        with self.assertRaisesRegex(ValueError, "intro-hoshino"):
            self.validate()
        self.cues[1].update(id="intro-hoshino", text="月乃です！")
        with self.assertRaisesRegex(ValueError, "星乃"):
            self.validate()

    def test_swapped_guide_and_single_speaker(self):
        self.cues[0]["guide"] = "kohaku"
        self.t["items"][0].update(guide="kohaku", speaker=58)
        with self.assertRaisesRegex(ValueError, "月乃"):
            self.validate()
        del self.cues[0]["guide"]
        for item in self.t["items"]:
            del item["guide"], item["speaker"]
        with self.assertRaisesRegex(ValueError, "--speaker"):
            self.validate()

    def test_intro_without_slide_highlight_and_legacy_dialogue(self):
        self.cues[0]["focus"] = [50, 90, 100, 20]
        with self.assertRaisesRegex(ValueError, "強調枠"):
            self.validate()
        for index in range(2):
            self.cues[index]["id"] = self.t["items"][index]["id"] = f"p01-{index+1}"
        self.t["items"][0]["focus"] = self.cues[0]["focus"]
        self.validate()
        check_guide(self.t["credit"], self.t)
