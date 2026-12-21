#!/usr/bin/env python3
"""Validate a narrative proposal, its confirmation, and downstream bindings.

The digest detects edits; it does NOT prove that a person approved the proposal.
Conversation evidence and semantic fidelity require a separate human/agent review.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import yaml


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def content_digest(brief):
    payload = {key: brief.get(key) for key in ("schema_version", "revision", "intent")}
    encoded = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest()


def validate_development_scenario(intent, *, confirmed, required):
    """Check the optional development walkthrough. Causality needs semantic review."""
    scenario = intent.get("development_scenario")
    if not required and "development_scenario" not in intent:
        return []
    if not isinstance(scenario, dict):
        return ["intent.development_scenario must describe the system and its users"]

    errors = []
    for key in ("system", "users", "problem", "usage_scope", "success_check"):
        if key == "usage_scope" and not confirmed and key in scenario and scenario[key] is None:
            continue  # An explicit open question is valid in a proposal.
        if not nonempty(scenario.get(key)):
            errors.append(f"intent.development_scenario.{key} must be nonempty text")
    features = scenario.get("core_features")
    if not isinstance(features, list) or not features or not all(map(nonempty, features)):
        errors.append("intent.development_scenario.core_features must be a nonempty text list")

    beats = intent.get("beats")
    if not isinstance(beats, list):
        return errors  # The general brief check reports the invalid list.
    found = False
    for index, beat in enumerate(beats):
        if not isinstance(beat, dict) or not {"trigger", "output", "ai_role"}.intersection(beat):
            continue  # Introductions, recaps and other non-development beats.
        found = True
        for key in ("trigger", "output", "ai_role"):
            if key == "ai_role" and key not in beat:
                continue
            if not nonempty(beat.get(key)):
                errors.append(f"intent.beats[{index}].{key} must be nonempty text")
    if not found:
        errors.append("intent.beats must include a development decision with trigger and output")
    return errors


def validate_brief(brief, require_confirmed=False, require_core_claim=False,
                   require_development_scenario=False):
    errors = []
    if not isinstance(brief, dict):
        return ["brief must be a mapping"]
    if type(brief.get("schema_version")) is not int or brief["schema_version"] != 1:
        errors.append("schema_version must be 1")
    if type(brief.get("revision")) is not int or brief["revision"] < 1:
        errors.append("revision must be a positive integer")
    intent = brief.get("intent")
    if not isinstance(intent, dict):
        return errors + ["intent must be a mapping"]
    for key in ("topic", "audience", "goal", "abstraction", "detail_placement"):
        if not nonempty(intent.get(key)):
            errors.append(f"intent.{key} must be nonempty text")
    if (require_core_claim or "core_claim" in intent) and not nonempty(intent.get("core_claim")):
        errors.append("intent.core_claim is missing. 今回の発表で、聴衆に一番伝えたいことは何ですか？")
    scope = intent.get("scope")
    if not isinstance(scope, dict):
        errors.append("intent.scope must be a mapping")
    else:
        for key in ("main", "supporting", "out_of_scope"):
            values = scope.get(key)
            if not isinstance(values, list) or any(not nonempty(v) for v in values):
                errors.append(f"scope.{key} must be a text list")
            elif key == "main" and not values:
                errors.append("scope.main must not be empty")
        if all(isinstance(scope.get(k), list) and all(nonempty(v) for v in scope[k])
               for k in ("main", "supporting", "out_of_scope")):
            groups = [set(scope[k]) for k in ("main", "supporting", "out_of_scope")]
            if groups[0] & groups[1] or groups[0] & groups[2] or groups[1] & groups[2]:
                errors.append("scope categories must not contain identical entries")
    beats = intent.get("beats")
    if not isinstance(beats, list) or not beats:
        errors.append("intent.beats must be a nonempty list")
    else:
        ids = []
        for beat in beats:
            if not isinstance(beat, dict) or any(not nonempty(beat.get(k)) for k in ("id", "purpose", "message")):
                errors.append("each beat requires id, purpose, message")
            else:
                ids.append(beat["id"])
        if len(ids) != len(set(ids)):
            errors.append("beat IDs must be unique")
    relations = intent.get("relationships")
    if not isinstance(relations, list):
        errors.append("intent.relationships must be a list")
    elif not relations and not nonempty(intent.get("relationship_note")):
        errors.append("empty relationships require relationship_note")
    else:
        for relation in relations:
            if not isinstance(relation, dict) or any(not nonempty(relation.get(k)) for k in ("from", "to", "label")):
                errors.append("each relationship requires from, to, label")
    examples = intent.get("examples")
    if not isinstance(examples, list) or any(not nonempty(v) for v in examples):
        errors.append("intent.examples must be a text list (may be empty)")
    uses = intent.get("pattern_uses")
    if not isinstance(uses, list):
        errors.append("intent.pattern_uses must be a list (may be empty)")
    else:
        for use in uses:
            if not isinstance(use, dict) or any(not nonempty(use.get(k)) for k in ("id", "reason")):
                errors.append("each pattern use requires id and reason")
    confirmation = brief.get("confirmation")
    if not isinstance(confirmation, dict):
        return errors + ["confirmation must be a mapping"]
    status = confirmation.get("status")
    if status not in ("pending", "confirmed"):
        errors.append("confirmation.status must be pending or confirmed")
    if require_confirmed and status != "confirmed":
        errors.append("narrative confirmation is pending; wait for the user")
    errors.extend(validate_development_scenario(
        intent, confirmed=status == "confirmed", required=require_development_scenario))
    if status == "confirmed":
        if confirmation.get("source") not in ("user-provided-flow", "explicit-approval"):
            errors.append("confirmation.source must identify explicit user direction")
        if not nonempty(confirmation.get("evidence")):
            errors.append("confirmation.evidence must locate the user's direction")
        try:
            if confirmation.get("content_sha256") != content_digest(brief):
                errors.append("confirmed content changed or digest missing; confirm the revised intent")
        except (TypeError, ValueError):
            errors.append("brief intent must contain JSON-compatible YAML values")
    return errors


def load_mapping(path):
    value = yaml.safe_load(path.read_text(encoding="utf-8-sig"))
    if not isinstance(value, dict):
        raise ValueError(f"{path}: expected a YAML mapping")
    return value


def validate_artifacts(story_path, blueprint_path=None, require_contract=False, brief_path=None,
                       require_core_claim=False, require_development_scenario=False):
    story = load_mapping(story_path)
    binding = story.get("narrative_brief")
    blueprint = load_mapping(blueprint_path) if blueprint_path else None
    if binding is None:
        if (require_contract or require_core_claim or require_development_scenario
                or (blueprint is not None and "narrative_brief" in blueprint)):
            return ["Story requires narrative_brief"], False
        return [], True
    if not isinstance(binding, dict) or not nonempty(binding.get("data_file")):
        return ["Story narrative_brief requires data_file"], False
    actual_path = (story_path.parent / binding["data_file"]).resolve()
    if brief_path and actual_path != brief_path.resolve():
        return ["Story references a different brief"], False
    brief = load_mapping(actual_path)
    errors = validate_brief(brief, require_confirmed=True, require_core_claim=require_core_claim,
                            require_development_scenario=require_development_scenario)
    if errors:
        return errors, False
    claim = brief["intent"].get("core_claim")
    if claim and story.get("kind") != "lt-slide-series":
        # A series shares a brief, but each talk has its own takeaway.
        is_part = story_path.resolve().parent.parent == actual_path.parent / "parts"
        body = story.get("story")
        if not isinstance(body, dict) or not nonempty(body.get("core_claim")):
            errors.append("Story requires story.core_claim")
        elif not is_part and body["core_claim"].strip() != claim.strip():
            errors.append("story.core_claim differs from the confirmed intent.core_claim")
    digest = content_digest(brief)
    if binding.get("content_sha256") != digest:
        errors.append("Story narrative_brief digest does not match confirmed brief")
    if blueprint is not None:
        other = blueprint.get("narrative_brief")
        if not isinstance(other, dict) or not nonempty(other.get("data_file")):
            errors.append("Blueprint requires narrative_brief.data_file")
        else:
            if (blueprint_path.parent / other["data_file"]).resolve() != actual_path:
                errors.append("Blueprint references a different brief")
            if other.get("content_sha256") != digest:
                errors.append("Blueprint narrative_brief digest does not match confirmed brief")
    return errors, False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--brief", type=Path)
    parser.add_argument("--story", type=Path)
    parser.add_argument("--blueprint", type=Path)
    parser.add_argument("--require-confirmed", action="store_true")
    parser.add_argument("--require-contract", action="store_true")
    parser.add_argument("--require-core-claim", action="store_true",
                        help="require the speaker's main message for new or rewritten talks")
    parser.add_argument("--require-development-scenario", action="store_true",
                        help="require an application scenario for a development walkthrough")
    parser.add_argument("--print-digest", action="store_true", help="does not grant or record approval")
    args = parser.parse_args()
    if not args.brief and not args.story:
        parser.error("--brief or --story is required")
    if args.blueprint and not args.story:
        parser.error("--blueprint requires --story")
    if args.print_digest and (not args.brief or args.story):
        parser.error("--print-digest requires --brief alone")
    try:
        if args.story:
            errors, skipped = validate_artifacts(args.story, args.blueprint,
                                                 args.require_contract or args.require_confirmed, args.brief,
                                                 require_core_claim=args.require_core_claim,
                                                 require_development_scenario=args.require_development_scenario)
        else:
            brief = load_mapping(args.brief)
            # Digest calculation is read-only and can repair a stale confirmation record
            # only after an actual user response; never write approval here.
            check = dict(brief)
            if args.print_digest:
                check["confirmation"] = {"status": "pending"}
            errors = validate_brief(check, args.require_confirmed or args.require_contract,
                                    require_core_claim=args.require_core_claim,
                                    require_development_scenario=args.require_development_scenario)
            skipped = False
        if errors:
            for error in errors:
                print(f"ERROR: {error}")
            return 1
        if args.print_digest:
            print(content_digest(brief))
        else:
            print("SKIPPED: legacy Story has no narrative brief; approval not verified" if skipped else
                  "OK: narrative brief contract (user evidence and slide meaning require separate review)")
        return 0
    except (OSError, ValueError, TypeError, yaml.YAMLError) as error:
        print(f"ERROR: {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
