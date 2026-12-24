from __future__ import annotations

import unittest
import copy

import validate_style_profile as target


class StyleProfileSlideCountTests(unittest.TestCase):
    def test_rejects_absolute_body_slide_floor(self):
        limits = "本文は各回28枚以上を品質下限とする。"
        self.assertTrue(target.absolute_slide_count_rules(limits))

    def test_allows_component_ratio_and_transition_range(self):
        limits = """
        - 10〜15分では感情や転換だけを担う独立スライドは1〜2枚を目安とする。
        duration_limits:
          thirty_minutes_or_more:
            statement_slides_max_ratio: 0.12
        """
        self.assertEqual([], target.absolute_slide_count_rules(limits))

    def test_rejects_structured_target_field(self):
        limits = "target_slide_count: 28"
        self.assertTrue(target.absolute_slide_count_rules(limits))


class NarrativePatternTests(unittest.TestCase):
    def setUp(self):
        self.rule = {
            "id": "flow", "dimension": "narrative", "scope": "candidate", "status": "contextual",
            "application": {"strength": "MAY"}, "evidence_basis": {"type": "observed-pattern"},
            "evidence": ["outline"],
            "narrative": {"moves": ["既知の前提", "困りごと", "提案"],
                          "transitions": ["問題へ接続", "答えを提示"],
                          "adaptation": "前回の発表がなければ既知の業務から始める",
                          "avoid_when": "別の順序が指定されている"},
        }
        self.source = {"id": "outline", "supports": ["flow"], "provenance": {
            "kind": "human-outline", "artifact_group": "one-talk", "locator": "本人の話の流れ"}}

    def errors(self, sources=None):
        return target.validate_narrative_patterns([self.rule], sources or [self.source])

    def test_one_human_outline_is_a_valid_candidate(self):
        self.assertEqual([], self.errors())

    def test_one_outline_cannot_become_stable_using_whole_profile_count(self):
        self.rule["status"] = "stable"
        unrelated = [{"id": f"other-{i}"} for i in range(6)]
        self.assertTrue(self.errors([self.source, *unrelated]))

    def test_three_revisions_of_same_talk_are_not_independent(self):
        sources = [copy.deepcopy(self.source) for _ in range(3)]
        for i, source in enumerate(sources):
            source["id"] = f"revision-{i}"
        self.rule["evidence"] = [s["id"] for s in sources]
        self.rule["status"] = "stable"
        self.rule["application"]["strength"] = "MUST"
        self.assertIn("three independent", " ".join(self.errors(sources)))

    def test_three_independent_human_sources_allow_reviewed_stable_rule(self):
        sources = [copy.deepcopy(self.source) for _ in range(3)]
        for i, source in enumerate(sources):
            source["id"] = f"talk-{i}"
            source["provenance"]["artifact_group"] = f"different-talk-{i}"
        self.rule.update(scope="shared", status="stable", evidence=[s["id"] for s in sources])
        self.rule["application"]["strength"] = "MUST"
        self.assertEqual([], self.errors(sources))

    def test_ai_draft_and_endorsed_revision_are_not_observed_habits(self):
        for kind in ("ai-draft", "user-endorsed-revision", "user-preference"):
            self.source["provenance"]["kind"] = kind
            with self.subTest(kind=kind):
                self.assertIn("not evidence", " ".join(self.errors()))

    def test_explicit_preference_applies_without_three_observations(self):
        self.rule["evidence_basis"]["type"] = "user-preference"
        self.rule["application"]["strength"] = "MUST"
        self.source["provenance"]["kind"] = "user-preference"
        self.assertEqual([], self.errors())

    def test_ai_draft_cannot_approve_itself(self):
        self.rule["evidence_basis"]["type"] = "user-preference"
        self.source["provenance"]["kind"] = "ai-draft"
        self.assertTrue(self.errors())

    def test_narrative_requires_source_locator_and_backlink(self):
        self.source["provenance"].pop("locator")
        self.source["supports"] = []
        errors = " ".join(self.errors())
        self.assertIn("locator", errors)
        self.assertIn("support this rule", errors)

    def test_transition_reason_and_adaptation_are_required(self):
        self.rule["narrative"]["transitions"] = []
        self.rule["narrative"].pop("adaptation")
        self.assertEqual(2, len(self.errors()))

    def test_legacy_rules_do_not_require_invented_provenance(self):
        self.rule.pop("dimension")
        self.rule.pop("narrative")
        self.source.pop("provenance")
        self.assertEqual([], self.errors())


if __name__ == "__main__":
    unittest.main()
