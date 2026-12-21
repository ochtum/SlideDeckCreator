from __future__ import annotations

import copy
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import yaml

import validate_narrative_brief as target


def brief_fixture():
    return {
        "schema_version": 1, "revision": 1,
        "intent": {
            "topic": "上流工程の判断支援", "audience": "PM・営業・開発", "goal": "役割と判断の境界を理解する",
            "scope": {"main": ["要望整理と判断"], "supporting": ["既存実装"], "out_of_scope": ["コード製造"]},
            "beats": [
                {"id": "problem", "purpose": "困りごとの共有", "message": "判断に必要な情報が分散している"},
                {"id": "proposal", "purpose": "仕組みの理解", "message": "AIが参照し、人が判断する"},
                {"id": "recap", "purpose": "内容の回収", "message": "資料と役割をそろえる"},
            ],
            "relationships": [{"from": "既存実装", "to": "要望整理", "label": "制約の判断材料"}],
            "relationship_note": "", "abstraction": "全体像→関係→代表例",
            "examples": ["返品期限変更"], "detail_placement": "実装詳細は補足に残す",
            "pattern_uses": [{"id": "familiar-problem-proposal-value", "reason": "既知の業務から広げる提案に合う"}],
        },
        "confirmation": {"status": "pending", "source": None, "evidence": None, "content_sha256": None},
    }


def confirm(brief, source="explicit-approval"):
    brief["confirmation"] = {
        "status": "confirmed", "source": source,
        "evidence": "本人の回答: この流れで進めてください",
        "content_sha256": target.content_digest(brief),
    }
    return brief


def development_brief():
    brief = brief_fixture()
    intent = brief["intent"]
    intent["development_scenario"] = {
        "system": "会議室予約アプリ", "users": "社員", "usage_scope": "社内限定",
        "problem": "空き時間を共有できず予約が重複する",
        "core_features": ["空き時間の確認", "予約"],
        "success_check": "同じ会議室を同時に申し込んでも一件だけ確定する",
    }
    intent["beats"][1].update(
        trigger="二人が同じ時間帯に申し込める", purpose="重複時に何を表示するか決める",
        ai_role="画面案を作る", message="後の人には別の時間帯を案内する",
        output="同時予約したときの表示例")
    return brief


class NarrativeBriefTests(unittest.TestCase):
    def test_development_scenario_is_scoped_and_does_not_fix_stages_or_require_ai(self):
        generic = confirm(brief_fixture())
        self.assertEqual([], target.validate_brief(generic, True))
        self.assertTrue(target.validate_brief(generic, True, require_development_scenario=True))
        brief = development_brief()
        del brief["intent"]["beats"][1]["ai_role"]
        self.assertEqual([], target.validate_brief(confirm(brief), True, require_development_scenario=True))

    def test_open_usage_scope_is_only_a_proposal(self):
        brief = development_brief()
        brief["intent"]["development_scenario"]["usage_scope"] = None
        self.assertEqual([], target.validate_brief(brief))
        self.assertIn("usage_scope", " ".join(target.validate_brief(confirm(brief))))

    def test_development_brief_rejects_missing_context_or_empty_step(self):
        for key in ("system", "users", "problem", "core_features", "success_check"):
            with self.subTest(field=key):
                brief = development_brief()
                brief["intent"]["development_scenario"][key] = [] if key == "core_features" else " "
                self.assertIn(key, " ".join(target.validate_brief(brief)))
        for key in ("trigger", "output", "ai_role"):
            with self.subTest(field=key):
                brief = development_brief()
                brief["intent"]["beats"][1][key] = ""
                self.assertIn(key, " ".join(target.validate_brief(brief)))
        brief = development_brief()
        brief["intent"]["beats"] = brief_fixture()["intent"]["beats"]
        self.assertTrue(target.validate_brief(brief))

    def test_changing_the_application_scope_invalidates_confirmation(self):
        brief = confirm(development_brief())
        brief["intent"]["development_scenario"]["usage_scope"] = "複数社で利用"
        self.assertIn("content changed", " ".join(target.validate_brief(brief, True)))

    def test_topic_goal_and_outline_alone_do_not_establish_a_claim(self):
        brief = confirm(brief_fixture(), "user-provided-flow")
        self.assertEqual([], target.validate_brief(brief, True))  # previously confirmed deck
        errors = target.validate_brief(brief, True, require_core_claim=True)
        self.assertIn("一番伝えたいこと", " ".join(errors))
        for invalid in ("  ", None, ["複数の案"]):
            brief["intent"]["core_claim"] = invalid
            self.assertIn("intent.core_claim", " ".join(target.validate_brief(brief)))

    def test_claim_is_covered_by_confirmation(self):
        brief = brief_fixture()
        brief["intent"]["core_claim"] = "AIの調査結果をもとに、現場が判断する。"
        self.assertTrue(target.validate_brief(brief, True, require_core_claim=True))
        confirm(brief)
        self.assertEqual([], target.validate_brief(brief, True, require_core_claim=True))
        brief["intent"]["core_claim"] = "判断はAIに任せる。"
        self.assertIn("content changed", " ".join(target.validate_brief(brief, True)))

    def test_proposal_is_valid_but_not_ready_for_production(self):
        brief = brief_fixture()
        self.assertEqual([], target.validate_brief(brief))
        self.assertIn("wait for the user", " ".join(target.validate_brief(brief, True)))

    def test_explicit_approval_and_user_supplied_flow_are_ready(self):
        for source in ("explicit-approval", "user-provided-flow"):
            with self.subTest(source=source):
                self.assertEqual([], target.validate_brief(confirm(brief_fixture(), source), True))

    def test_silence_is_not_a_confirmation_source(self):
        brief = confirm(brief_fixture(), "no-objection")
        self.assertTrue(target.validate_brief(brief, True))

    def test_missing_user_evidence_rejected(self):
        brief = confirm(brief_fixture())
        brief["confirmation"]["evidence"] = ""
        self.assertTrue(target.validate_brief(brief, True))

    def test_change_to_scope_order_or_revision_invalidates_digest(self):
        for field in ("scope", "order", "revision"):
            brief = confirm(brief_fixture())
            if field == "scope":
                brief["intent"]["scope"]["main"].append("製造手順")
            elif field == "order":
                brief["intent"]["beats"].reverse()
            else:
                brief["revision"] += 1
            with self.subTest(field=field):
                self.assertIn("content changed", " ".join(target.validate_brief(brief, True)))

    def test_key_order_and_confirmation_wording_do_not_change_digest(self):
        brief = confirm(brief_fixture())
        expected = target.content_digest(brief)
        brief["intent"] = dict(reversed(list(brief["intent"].items())))
        brief["confirmation"]["evidence"] += "（会話に記録）"
        self.assertEqual(expected, target.content_digest(brief))

    def test_unlabeled_relationship_and_duplicate_beat_rejected(self):
        brief = brief_fixture()
        brief["intent"]["relationships"][0]["label"] = ""
        brief["intent"]["beats"].append(copy.deepcopy(brief["intent"]["beats"][0]))
        errors = " ".join(target.validate_brief(brief))
        self.assertIn("relationship", errors)
        self.assertIn("unique", errors)

    def test_single_concept_needs_no_forced_diagram_or_profile(self):
        brief = brief_fixture()
        brief["intent"]["relationships"] = []
        brief["intent"]["relationship_note"] = "単一の定義で、比較や参照関係を扱わない"
        brief["intent"]["pattern_uses"] = []
        brief["intent"]["examples"] = []
        self.assertEqual([], target.validate_brief(brief))

    def test_malformed_data_returns_findings(self):
        for value in (None, [], {}, {"intent": []}, {**brief_fixture(), "confirmation": []}):
            with self.subTest(value=value):
                self.assertTrue(target.validate_brief(value))


class NarrativeBindingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.brief_path = self.root / "00-narrative-brief.yaml"
        self.story_path = self.root / "01-story.yaml"
        self.blueprint_path = self.root / "02-blueprint.yaml"
        self.brief = confirm(brief_fixture())
        self.binding = {"data_file": "./00-narrative-brief.yaml", "content_sha256": target.content_digest(self.brief)}
        self.write(self.brief_path, self.brief)
        self.write(self.story_path, {"narrative_brief": self.binding})
        self.write(self.blueprint_path, {"narrative_brief": self.binding})

    def write(self, path, data):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(yaml.safe_dump(data, allow_unicode=True), encoding="utf-8")

    def test_matching_bindings_pass(self):
        self.assertEqual(([], False), target.validate_artifacts(self.story_path, self.blueprint_path, True))

    def test_development_walkthrough_cli_checks_bound_brief_without_rewriting_it(self):
        command = [sys.executable, "-B", "-X", "utf8", str(Path(target.__file__)),
                   "--story", str(self.story_path), "--blueprint", str(self.blueprint_path),
                   "--require-development-scenario"]
        for data, status in [(self.brief, 1), (confirm(development_brief()), 0)]:
            with self.subTest(expected=status):
                self.write(self.brief_path, data)
                binding = {**self.binding, "content_sha256": target.content_digest(data)}
                for path in (self.story_path, self.blueprint_path):
                    self.write(path, {"narrative_brief": binding})
                before = self.brief_path.read_bytes()
                result = subprocess.run(command, capture_output=True, text=True, encoding="utf-8")
                self.assertEqual(status, result.returncode, result.stdout + result.stderr)
                self.assertEqual(before, self.brief_path.read_bytes())

    def test_claim_follows_confirmed_intent_into_single_story(self):
        claim = "AIの調査結果をもとに、現場が判断する。"
        self.brief["intent"]["core_claim"] = claim
        self.write(self.brief_path, confirm(self.brief))
        binding = {**self.binding, "content_sha256": target.content_digest(self.brief)}
        doc = {"narrative_brief": binding}
        for value in (None, "別の結論", claim):
            doc["story"] = {"core_claim": value}
            self.write(self.story_path, doc)
            errors, skipped = target.validate_artifacts(self.story_path, require_core_claim=True)
            self.assertFalse(skipped)
            self.assertEqual(value == claim, not errors)
        self.write(self.story_path, {"kind": "lt-slide-series", "narrative_brief": binding})
        self.assertEqual(([], False), target.validate_artifacts(self.story_path, require_core_claim=True))
        part = self.root / "parts" / "intro" / "01-story.yaml"
        doc["narrative_brief"] = {**binding, "data_file": "../../00-narrative-brief.yaml"}
        doc["story"]["core_claim"] = "調査の前に、現場で必要な資料を整理する。"
        self.write(part, doc)
        self.assertEqual(([], False), target.validate_artifacts(part, require_core_claim=True))
        del doc["story"]
        self.write(part, doc)
        self.assertTrue(target.validate_artifacts(part, require_core_claim=True)[0])

    def test_cli_missing_claim_prompts_even_with_a_confirmed_outline(self):
        before = self.brief_path.read_bytes()
        result = subprocess.run([sys.executable, "-B", "-X", "utf8", str(Path(target.__file__)),
                                 "--story", str(self.story_path), "--require-contract", "--require-core-claim"],
                                capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(1, result.returncode)
        self.assertIn("一番伝えたいこと", result.stdout)
        self.assertEqual(before, self.brief_path.read_bytes())

    def test_changed_story_digest_fails(self):
        self.write(self.story_path, {"narrative_brief": {**self.binding, "content_sha256": "old"}})
        errors, _ = target.validate_artifacts(self.story_path, self.blueprint_path, True)
        self.assertIn("Story narrative_brief digest", " ".join(errors))

    def test_blueprint_cannot_silently_drop_binding(self):
        self.write(self.blueprint_path, {"slides": []})
        errors, _ = target.validate_artifacts(self.story_path, self.blueprint_path)
        self.assertTrue(errors)

    def test_legacy_skip_is_not_a_new_authoring_bypass(self):
        self.write(self.story_path, {"slides": []})
        self.write(self.blueprint_path, {"slides": []})
        self.assertEqual(([], True), target.validate_artifacts(self.story_path, self.blueprint_path))
        self.assertTrue(target.validate_artifacts(self.story_path, self.blueprint_path, True)[0])
        self.assertTrue(target.validate_artifacts(self.story_path, require_core_claim=True)[0])

    def test_part_uses_relative_path_to_shared_brief(self):
        part = self.root / "parts" / "part-01"
        binding = {**self.binding, "data_file": "../../00-narrative-brief.yaml"}
        self.write(part / "01-story.yaml", {"narrative_brief": binding})
        self.write(part / "02-blueprint.yaml", {"narrative_brief": binding})
        self.assertEqual(([], False), target.validate_artifacts(part / "01-story.yaml", part / "02-blueprint.yaml", True))

    def test_cli_pending_exits_nonzero_without_modifying_file(self):
        self.write(self.brief_path, brief_fixture())
        original = self.brief_path.read_bytes()
        result = subprocess.run([sys.executable, "-B", str(Path(target.__file__)), "--brief", str(self.brief_path),
                                 "--require-confirmed"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(1, result.returncode)
        self.assertIn("wait for the user", result.stdout)
        self.assertEqual(original, self.brief_path.read_bytes())

    def test_cli_print_digest_does_not_grant_approval(self):
        self.write(self.brief_path, brief_fixture())
        original = self.brief_path.read_bytes()
        result = subprocess.run([sys.executable, "-B", str(Path(target.__file__)), "--brief", str(self.brief_path),
                                 "--print-digest"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual(target.content_digest(brief_fixture()), result.stdout.strip())
        self.assertEqual(original, self.brief_path.read_bytes())


if __name__ == "__main__":
    unittest.main()
