import json
from pathlib import Path
from subprocess import CalledProcessError
import tempfile
import unittest
from unittest.mock import patch

from edit import change, save


class Editor(unittest.TestCase):
    def setUp(self):
        self.cue = dict(id="p01-01", text="期日", pose="rest")
        self.sibling = dict(id="p01-02", text="提案")
        self.script = dict(pages=[dict(cues=[self.cue, self.sibling])])

    def test_text_preserves_reading_even_if_previously_implicit(self):
        change(self.script, "p01-01", text="期日。")
        self.assertEqual(self.cue["reading"], "期日")
        change(self.script, "p01-01", text="期限", read_text=True)
        self.assertNotIn("reading", self.cue)
        self.assertEqual(self.cue["text"], "期限")

    def test_reading_preserves_caption_and_other_cues(self):
        change(self.script, "p01-01", reading="きじつ", pose="point")
        self.assertEqual(self.cue, dict(id="p01-01", text="期日", pose="point", reading="きじつ"))
        self.assertEqual(self.sibling, dict(id="p01-02", text="提案"))

    def test_reject_unknown_ambiguous_and_multiline(self):
        with self.assertRaises(ValueError):
            change(self.script, "missing", pose="wave")
        with self.assertRaises(ValueError):
            change(self.script, "p01-01", text="期日\n変更")
        self.sibling["id"] = "P01-01"
        with self.assertRaises(ValueError):
            change(self.script, "p01-01", pose="wave")

    @patch("edit.subprocess.run")
    def test_validation_rollback_and_backup(self, validate):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            path = root / "script.json"
            original = json.dumps(self.script).encode()
            path.write_bytes(original)
            change(self.script, "p01-01", reading="きじつ")
            validate.side_effect = CalledProcessError(1, "validate_script.py")
            with self.assertRaises(CalledProcessError):
                save(root, original, self.script)
            self.assertEqual(path.read_bytes(), original)
            self.assertEqual(list(root.glob("script-*.json")), [])
            validate.side_effect = None
            backup = save(root, original, self.script)
            self.assertEqual(backup.read_bytes(), original)
            self.assertEqual(json.loads(path.read_bytes()), self.script)
            with self.assertRaises(ValueError):
                save(root, original, self.script)
