from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

REGISTRY = json.loads(Path(__file__).with_name("libraries.json").read_text(encoding="utf-8"))
VERSION = re.compile(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?")


def plan(project: Path, selections: list[str], motion_justification: str = "") -> list[str]:
    if not (project / "package.json").is_file():
        raise ValueError("Choose an existing npm project; do not silently scaffold or replace its stack.")
    if any((project / lock).exists() for lock in ("pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb")):
        raise ValueError("Use the project's existing package manager manually; this installer is npm-only.")
    packages = {}
    manifest = json.loads((project / "package.json").read_text(encoding="utf-8"))
    for selection in selections:
        name, sep, version = selection.partition("@")
        if name not in REGISTRY or REGISTRY[name]["package"] is None:
            raise ValueError("Choose p5, three, gsap or motion. Magic UI uses the reviewed component workflow in README.md.")
        if not sep or not VERSION.fullmatch(version):
            raise ValueError(f"{name}: supply a reviewed exact version, not latest or a range.")
        if name in packages and packages[name] != version:
            raise ValueError(f"Conflicting versions for {name}.")
        packages[name] = version
    installed = set(manifest.get("dependencies", {})) | set(manifest.get("devDependencies", {}))
    if {"gsap", "motion"} <= (set(packages) | installed) and not motion_justification.strip():
        raise ValueError("GSAP and Motion overlap. Document separate responsibilities with --motion-justification.")
    return ["npm", "install", "--save-exact", "--ignore-scripts", "--no-audit", "--no-fund",
            "--registry=https://registry.npmjs.org", *(f"{name}@{version}" for name, version in packages.items())]


def plan_magic_component(project: Path, component: str, cli_version: str) -> list[str]:
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", component):
        raise ValueError("Use one official Magic UI component slug, not a URL or template.")
    if not VERSION.fullmatch(cli_version):
        raise ValueError("Provide a reviewed exact shadcn CLI version.")
    if not (project / "components.json").is_file():
        raise ValueError("Use an existing compatible shadcn project; initialize explicitly if appropriate.")
    if any((project / lock).exists() for lock in ("pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb")):
        raise ValueError("Use the existing package manager's official registry workflow.")
    deps = json.loads((project / "package.json").read_text(encoding="utf-8"))
    if "react" not in (set(deps.get("dependencies", {})) | set(deps.get("devDependencies", {}))):
        raise ValueError("Magic UI requires a compatible React project.")
    return ["npm", "exec", "--yes", f"--package=shadcn@{cli_version}", "--",
            "shadcn", "add", REGISTRY["magic-ui"]["registry"].format(name=component)]


def main() -> int:
    parser = argparse.ArgumentParser(description="Plan or install selected frontend libraries in an existing npm project.")
    parser.add_argument("libraries", nargs="*", help="Reviewed exact selections, e.g. three@<version>")
    parser.add_argument("--project", type=Path, default=Path("."))
    parser.add_argument("--motion-justification", default="")
    parser.add_argument("--apply", action="store_true", help="Authorize package installation in the specified project.")
    parser.add_argument("--magic-component", help="One reviewed official Magic UI component slug.")
    parser.add_argument("--shadcn-version", default="", help="Exact reviewed CLI version.")
    parser.add_argument("--reviewed-component", action="store_true", help="Confirm registry item source and dependencies were reviewed.")
    args = parser.parse_args()
    try:
        if args.magic_component:
            if args.libraries:
                raise ValueError("Install npm libraries and Magic UI components in separate operations.")
            command = plan_magic_component(args.project, args.magic_component, args.shadcn_version)
            if args.apply and not args.reviewed_component:
                raise ValueError("Review the official registry item and CLI before applying.")
        else:
            if not args.libraries:
                raise ValueError("Supply selected libraries or --magic-component.")
            command = plan(args.project, args.libraries, args.motion_justification)
        print(json.dumps({"project": str(args.project.resolve()), "command": command,
                          "apply_requested": args.apply, "motion_justification": args.motion_justification}, indent=2))
        if not args.apply:
            return 0
        if not shutil.which("npm"):
            raise RuntimeError("npm unavailable; install the official Node.js toolchain first.")
        subprocess.run(command, cwd=args.project, check=True, timeout=300,
                       env={**os.environ, "npm_config_ignore_scripts": "true"},
                       stdin=subprocess.DEVNULL)
        print("Installation completed. Review the package and lock diff, then run test_libraries.py and app-specific browser tests.")
        return 0
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as exc:
        print(f"Installation blocked: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
