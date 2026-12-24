"""Offline checks for cue timing, voice reuse and source tracking."""
import hashlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import wave

import synthesize as vx


class EngineStub:
    def __init__(self):
        self.renders = []
        self.queries = []
        self.speakers = []
        self.voices = [
            {"name": name, "version": "1", "styles": [
                {"id": style, "type": "streaming_talk", "name": "ノーマル"}]}
            for style, name in [(2, "テスト"), (58, "猫使ビィ"), (8, "春日部つむぎ")]
        ]

    def call(self, path, body=None, **params):
        if path == "version":
            return "test"
        if path == "speakers":
            return self.voices
        if path == "audio_query":
            return {"kana": params["text"]}
        assert path == "synthesis"
        self.speakers.append(params["speaker"])
        self.renders.append(body["kana"])
        self.queries.append(body.copy())
        # Nonempty byte fixture straddles a frame boundary. No audio device or server.
        output = io.BytesIO()
        with wave.open(output, "wb") as wav:
            wav.setparams((1, 2, vx.RATE, 0, "NONE", ""))
            wav.writeframes(b"\0\0" * 2000 + b"\x00\x50")
        return output.getvalue()


class TestSynthesis(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.work = Path(folder.name)
        self.client = EngineStub()
        self.cues = [
            dict(id="q1", text="期日", reading="きじつ", pose="wave"),
            dict(id="q2", text="未定"),
            dict(id="q3", text="", holdSec=1.0),
        ]
        self.script = dict(fps=24, pages=[
            dict(page=2, title="質問", theme="扱い", chapter="相談", cues=self.cues)])

    def run_build(self, speaker=2):
        path = self.work / "script.json"
        path.write_text(json.dumps(self.script), "utf8")
        with patch.object(vx, "normalize", lambda src, dst: src.replace(dst)):
            return vx.build(self.work, self.client, speaker)

    def test_default_voice_follows_guide_and_ignores_silent_guest(self):
        for guide, speaker, name, other in [
            ("kohaku", 58, "猫使ビィ", "kohaku-long"),
            ("kohaku-long", 8, "春日部つむぎ", "kohaku")
        ]:
            with self.subTest(guide=guide):
                self.script["guide"] = guide
                self.cues[2]["guide"] = other
                result = self.run_build(None)
                self.assertEqual(result["credit"], "VOICEVOX:" + name)
                self.assertEqual(result["voice"]["speaker"], speaker)
                self.assertEqual([it["guide"] for it in result["items"]], [guide, guide, other])
                self.assertEqual([it.get("speaker") for it in result["items"]], [speaker, speaker, None])
        self.assertEqual(self.client.speakers, [58, 58, 8, 8])

    def test_sisters_cache_credits_and_audit(self):
        self.script["guide"] = "kohaku"
        self.cues[1].update(guide="kohaku-long", reading="きじつ")
        result = self.run_build(None)
        self.assertEqual(self.client.speakers, [58, 8])
        self.assertEqual(result["credit"], "VOICEVOX:猫使ビィ　VOICEVOX:春日部つむぎ")
        self.assertEqual([v["speaker"] for v in result["voices"]], [58, 8])
        audit = json.loads((self.work / "pronunciation.json").read_text("utf8"))
        self.assertEqual([row["speaker"] for row in audit], [58, 8])
        self.assertNotEqual(audit[0]["key"], audit[1]["key"])
        self.cues[1]["guide"] = "kohaku"
        self.assertEqual(self.run_build(None)["credit"], "VOICEVOX:猫使ビィ")
        self.assertEqual(self.client.speakers, [58, 8])

    def test_explicit_speaker_overrides_guide_cast(self):
        self.script["guide"] = "kohaku"
        self.cues[1]["guide"] = "kohaku-long"
        result = self.run_build(2)
        self.assertEqual(self.client.speakers, [2, 2])
        self.assertEqual(result["credit"], "VOICEVOX:テスト")
        self.assertNotIn("voices", result)
        self.assertNotIn("guide", result["items"][0])

    def test_nekomiya_pronunciation_and_voice_switch(self):
        self.script["guide"] = "kohaku-long"
        self.cues[:] = [
            dict(id="intro-tsukino", text="猫宮姉妹の月乃です。"),
            dict(id="intro-hoshino", text="星乃だよ！", guide="kohaku"),
            dict(id="q", text="つき姉、教えて。", guide="kohaku"),
            dict(id="a", text="星乃、試してみて。", reading="ほしの、ためしてみて。"),
        ]
        result = self.run_build(None)
        self.assertEqual(self.client.speakers, [8, 58, 58, 8])
        self.assertEqual(self.client.renders, ["ネコミヤ姉妹のツキノです。", "ホシノだよ！",
                                               "つきねえ、教えて。", "ほしの、ためしてみて。"])
        self.assertEqual([c["text"] for c in result["items"]], [c["text"] for c in self.cues])
        with self.assertRaisesRegex(ValueError, "speaker"):
            self.run_build(8)
        self.assertEqual(vx.spoken_text(self.cues[0], False), self.cues[0]["text"])

    def test_validate_all_guides_and_voice_names_before_synthesis(self):
        with self.assertRaisesRegex(ValueError, "--speaker"):
            self.run_build(None)
        self.script["guide"] = "kohaku"
        self.cues[1]["guide"] = "cat"
        with self.assertRaisesRegex(ValueError, "q2"):
            self.run_build(None)
        self.cues[1]["guide"] = "kohaku-long"
        self.client.voices[2]["styles"][0]["name"] = "その他"
        with self.assertRaisesRegex(ValueError, "ノーマル"):
            self.run_build(None)
        self.client.voices[2]["styles"][0]["name"] = "ノーマル"
        self.client.voices[2]["name"] = "別の話者"
        with self.assertRaisesRegex(ValueError, "春日部つむぎ"):
            self.run_build(None)
        self.assertEqual(self.client.speakers, [])

    def test_timing_and_script(self):
        result = self.run_build()
        self.assertEqual(result["scriptSha256"], hashlib.sha256(
            (self.work / "script.json").read_bytes()).hexdigest())
        self.assertEqual(result["credit"], "VOICEVOX:テスト")
        self.assertEqual(result["items"][0]["text"], "期日")
        self.assertEqual([c["from"] for c in result["items"]], [0, 3, 6])
        self.assertEqual(result["mouth"][:3], [0, 4, 0])
        self.assertEqual(result["mouth"][-24:], [0]*24)
        self.assertEqual(result["frames"], 30)
        with wave.open(str(self.work / "public" / "narration.wav")) as wav:
            self.assertEqual(wav.getnframes(), 30 * 2000)
        self.assertNotIn("reading", result["items"][0])

    def test_selective_regeneration(self):
        self.run_build()
        self.cues[0]["text"] = "期日。"
        self.cues[1]["reading"] = "みてい"
        self.run_build()
        self.assertEqual(self.client.renders, ["きじつ", "未定", "みてい"])
        # Invalid cached audio must never be passed to the renderer.
        audit = json.loads((self.work / "pronunciation.json").read_text("utf8"))
        (self.work / "voice-cache" / (audit[0]["key"] + ".wav")).write_bytes(b"")
        self.run_build()
        self.assertEqual(self.client.renders, ["きじつ", "未定", "みてい", "きじつ"])

    def test_per_cue_delivery_and_silent_gap(self):
        self.script["delivery"] = {"pitchScale": .016, "intonationScale": 1.14}
        self.cues[1]["delivery"] = {"speedFactor": .96, "intonationScale": 1.17}
        first = self.run_build()
        normal, question = self.client.queries
        self.assertEqual((normal["speedScale"], normal["intonationScale"]), (1, 1.14))
        self.assertEqual((question["speedScale"], question["pitchScale"], question["intonationScale"]),
                         (.96, .016, 1.17))
        self.cues[1]["pauseSec"] = .58
        second = self.run_build()
        self.assertGreater(second["items"][1]["to"], first["items"][1]["to"])
        self.assertEqual(len(self.client.queries), 2)
        self.cues[1]["delivery"]["pitchScale"] = .01
        self.run_build()
        self.assertEqual(self.client.renders, ["きじつ", "未定", "未定"])

    def test_reject_invalid_delivery_before_synthesis(self):
        for field, value in [("delivery", {"wrongKey": 1}), ("delivery", {"speedFactor": False}),
                             ("delivery", {"pitchScale": 1}), ("pauseSec", -1)]:
            with self.subTest(field=field, value=value), self.assertRaises(ValueError):
                self.cues[1][field] = value
                self.run_build()
            del self.cues[1][field]
        self.assertEqual(self.client.renders, [])

    def test_invalid_inputs(self):
        with self.assertRaisesRegex(ValueError, "No talk"):
            vx.identify(self.client, 55)
        self.cues[2]["holdSec"] = 0
        with self.assertRaisesRegex(ValueError, "holdSec"):
            vx.validate(self.script)
        self.cues[1]["id"] = "q1"
        with self.assertRaisesRegex(ValueError, "duplicate"):
            vx.validate(self.script)
        self.assertFalse((self.work / "public").exists())


if __name__ == "__main__":
    unittest.main()
