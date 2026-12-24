"""Check image-selection evidence; this cannot judge aesthetics or authenticate provenance."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
from typing import Any

from generate_assets import png_info


def require(condition: Any, message: str) -> None:
    if not condition:
        raise ValueError(message)


def value(obj: dict, key: str) -> str:
    result = obj.get(key)
    require(isinstance(result, str) and result.strip(), f"Missing {key}")
    return result.strip()


def local_file(root: Path, path: str) -> Path:
    target = (root / path).resolve()
    require(target.is_relative_to(root) and target.is_file() and target.stat().st_size > 0,
            f"Missing or out-of-workspace evidence: {path}")
    return target


def array(obj: dict, key: str) -> list:
    result = obj.get(key)
    require(isinstance(result, list), f"Missing list: {key}")
    return result


def check(root: Path, manifest: dict) -> int:
    root = root.resolve()
    inventory = array(manifest, "images")
    if not inventory:
        value(manifest, "no_images_reason")
        local_file(root, value(manifest, "inventory_review"))
        return 0
    names: set[str] = set()
    for item in inventory:
        name = value(item, "slot")
        require(name not in names, f"Duplicate visual slot: {name}")
        names.add(name)
        method = value(item, "method")
        require(method in {"image-model", "authorized-photo", "precise-3d", "functional-graphic"},
                f"{name}: unapproved image method")
        value(item, "reason")
        if method == "functional-graphic":
            # The reviewer must verify this is actually functional, not a hero/photo substitute.
            local_file(root, value(item, "review"))
            continue
        refs = array(item, "references")
        require(len(refs) >= 2, f"{name}: two professional reference images required")
        paths: set[Path] = set()
        reference_hashes: set[str] = set()
        for ref in refs:
            url = value(ref, "url")
            require(url.startswith(("https://", "http://")), f"{name}: reference needs source URL")
            path = local_file(root, value(ref, "path"))
            paths.add(path)
            reference_hashes.add(png_info(path)["sha256"])
        require(len(paths) >= 2 and len(reference_hashes) >= 2, f"{name}: references must be distinct")
        value(item, "reviewer")
        local_file(root, value(item, "review"))
        require(item.get("approved") is True, f"{name}: independent review did not pass")
        candidates = array(item, "candidates")
        require(type(item.get("main")) is bool, f"{name}: main must be a boolean")
        minimum = 3 if item["main"] and method != "authorized-photo" else 1
        require(len(candidates) >= minimum, f"{name}: insufficient candidates")
        hashes: set[str] = set()
        selected = local_file(root, value(item, "selected"))
        choices: set[Path] = set()
        for candidate in candidates:
            path = local_file(root, value(candidate, "path"))
            choices.add(path)
            if method == "authorized-photo":
                value(candidate, "rights")
                require(path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".avif"},
                        f"{name}: photo must be raster")
                continue
            actual = png_info(path)
            hashes.add(actual["sha256"])
            receipt = json.loads(local_file(root, value(candidate, "receipt")).read_text(encoding="utf-8"))
            require(receipt.get("sha256") == actual["sha256"], f"{name}: receipt hash mismatch")
            task = receipt.get("task")
            if method == "image-model":
                require(task in {"text-to-image", "image-to-image", "external-image"},
                        f"{name}: procedural/3D output is not image-model evidence")
                value(receipt, "provider")
                if task == "external-image":
                    value(receipt, "job_evidence")
                else:
                    require(value(receipt, "model") == value(candidate, "model"),
                            f"{name}: model receipt mismatch")
                value(candidate, "model")
            else:
                require(task == "3d-render" and receipt.get("scene") not in (None, "diagnostic geometry"),
                        f"{name}: exact 3D requires a production scene receipt")
        require(selected in choices, f"{name}: selected file is not a reviewed candidate")
        require(len(choices) == len(candidates), f"{name}: duplicate candidate paths")
        if method != "authorized-photo":
            require(len(hashes) == len(candidates), f"{name}: duplicate candidate image bytes")
    return len(inventory)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workspace", type=Path, default=Path.cwd())
    parser.add_argument("--manifest", default=".mocha/IMAGE-GATE.json")
    args = parser.parse_args()
    try:
        root = args.workspace.resolve()
        manifest = json.loads(local_file(root, args.manifest).read_text(encoding="utf-8"))
        count = check(root, manifest)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        print(f"Image evidence gate FAIL: {exc}", file=sys.stderr)
        return 1
    print(f"Image evidence gate PASS: {count} declared slots. Visual quality, completeness and provenance still require independent review.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
