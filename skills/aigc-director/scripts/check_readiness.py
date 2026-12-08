#!/usr/bin/env python3
"""Read-only production readiness checks. No generation or aesthetic certification."""
import argparse
import json
import sys
from pathlib import Path


def check(data, root, stage):
    errors = []
    def need(condition, message):
        if not condition:
            errors.append(message)
    def text(value):
        return isinstance(value, str) and bool(value.strip()) and not value.strip().lower().startswith(("填写", "todo", "tbd"))
    def file(value, label):
        if not text(value):
            errors.append(f"{label}: missing path")
            return
        path = Path(value).expanduser()
        if not path.is_absolute():
            path = root / path
        need(path.is_file() and path.stat().st_size > 0, f"{label}: file missing or empty: {path}")
    def passed(value, keys, label):
        if not isinstance(value, dict):
            errors.append(f"{label}: missing review record")
            return
        for key in keys:
            need(value.get(key) is True, f"{label}: {key} not reviewed as passed")

    if not isinstance(data, dict):
        return ["manifest must be an object"]
    project = data.get("project", {})
    if not isinstance(project, dict):
        return ["project must be an object"]
    for key in ("story", "audience_response", "aspect_ratio", "hook", "payoff"):
        need(text(project.get(key)), f"project.{key}: required")
    duration = project.get("duration_seconds")
    need(type(duration) in (int, float) and duration > 0, "project.duration_seconds: must be positive")
    assets, shots = data.get("assets"), data.get("shots")
    if not isinstance(assets, list) or not isinstance(shots, list):
        return errors + ["assets and shots must be arrays"]
    need(bool(assets), "assets: empty; nothing inspected")
    need(bool(shots), "shots: empty; nothing inspected")
    ids = {}
    types = {"character", "wardrobe", "prop", "environment"}
    for i, asset in enumerate(assets):
        label = f"asset[{i}]"
        if not isinstance(asset, dict):
            errors.append(f"{label}: must be an object")
            continue
        aid = asset.get("id")
        if not text(aid):
            errors.append(f"{label}: missing id")
            continue
        need(aid not in ids, f"{aid}: duplicate asset id")
        ids[aid] = asset
        need(asset.get("type") in types, f"{aid}: unsupported type")
        file(asset.get("file"), aid)
        need(asset.get("status") == "accepted", f"{aid}: asset not accepted")
        passed(asset.get("review"), ["appearance", "consistency"], aid)
    visiting, done = set(), set()
    def visit(aid):
        if aid in done:
            return
        if aid in visiting:
            errors.append(f"{aid}: cyclic dependency")
            return
        visiting.add(aid)
        deps = ids[aid].get("depends_on", [])
        if not isinstance(deps, list) or not all(text(x) for x in deps):
            errors.append(f"{aid}: depends_on must be an array of ids")
        else:
            for dep in deps:
                if dep not in ids:
                    errors.append(f"{aid}: unknown dependency {dep}")
                else:
                    visit(dep)
        visiting.remove(aid)
        done.add(aid)
    for aid in ids:
        visit(aid)
    seen = set()
    for i, shot in enumerate(shots):
        label = f"shot[{i}]"
        if not isinstance(shot, dict):
            errors.append(f"{label}: must be an object")
            continue
        sid = shot.get("id")
        if not text(sid):
            errors.append(f"{label}: missing id")
            continue
        need(sid not in seen, f"{sid}: duplicate shot id")
        seen.add(sid)
        for key in ("purpose", "start_state", "action", "end_state", "join"):
            need(text(shot.get(key)), f"{sid}.{key}: required")
        refs = shot.get("references")
        if not isinstance(refs, list) or not refs or not all(text(x) for x in refs):
            errors.append(f"{sid}: references must be a non-empty array of asset ids")
        else:
            for ref in refs:
                need(ref in ids, f"{sid}: unknown asset {ref}")
        if stage in ("video", "edit"):
            file(shot.get("frame"), f"{sid}.frame")
            file(shot.get("prompt"), f"{sid}.prompt")
            passed(shot.get("preflight"), ["frame", "references", "continuity", "action", "audio"], sid)
        if stage == "edit":
            file(shot.get("selected_video"), f"{sid}.selected_video")
            passed(shot.get("result_review"), ["visual", "continuity", "audio"], sid)
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--stage", choices=["frames", "video", "edit"], required=True)
    args = parser.parse_args()
    try:
        data = json.loads(args.manifest.read_text(encoding="utf-8"))
        errors = check(data, args.manifest.resolve().parent, args.stage)
    except (OSError, ValueError) as exc:
        print(f"BLOCKED: {exc}")
        return 2
    if errors:
        print(f"BLOCKED — {len(errors)} preparation issues")
        for error in errors:
            print(f"- {error}")
        return 1
    print(f"READY RECORDS — {args.stage}: paths and declared reviews checked.")
    print("Not an image/audio review or a generation guarantee. Verify actual inputs and outputs visually.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
