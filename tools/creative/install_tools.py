from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from common import REGISTRY, executable, module_available, run_checked, venv_python


def python_for_blender() -> list[str]:
    if sys.version_info[:2] == (3, 11):
        return [sys.executable]
    if executable("python3.11"):
        return ["python3.11"]
    if os.name == "nt" and executable("py"):
        return ["py", "-3.11"]
    raise RuntimeError("bpy requires Python 3.11; install official Python 3.11 or Blender first.")


def install(provider: str, root: Path, apply: bool, force_bpy: bool = False) -> str:
    if provider == "canva":
        return "Connect Canva in the active Claude session using its official OAuth flow; no API secret is installed."
    if provider == "blender" and executable("blender") and not force_bpy:
        return "Blender executable found; run test_tools.py to verify rendering."
    target = venv_python(root, provider)
    if provider == "huggingface":
        modules = ("huggingface_hub", "PIL")
    else:
        modules = ("bpy",)
    if target.is_file() and all(module_available(target, module) for module in modules):
        return f"{provider} isolated environment already imports required modules; run the smoke test."
    if not apply:
        return f"Plan: create {root / provider} and install {', '.join(REGISTRY[provider]['packages'])}; use --apply to authorize."
    launcher = python_for_blender() if provider == "blender" else [sys.executable]
    root.mkdir(parents=True, exist_ok=True)
    if not target.is_file():
        run_checked([*launcher, "-m", "venv", str(root / provider)], timeout=120)
    run_checked([str(target), "-m", "pip", "--isolated", "install",
                 "--index-url", "https://pypi.org/simple", "--only-binary=:all:",
                 *REGISTRY[provider]["packages"]], timeout=1800)
    if not all(module_available(target, module) for module in modules):
        raise RuntimeError("Install finished, but import verification failed.")
    return f"{provider} installed and imports verified; generation has not been tested."


def main() -> int:
    parser = argparse.ArgumentParser(description="Install allowlisted creative packages in isolated environments.")
    parser.add_argument("providers", nargs="+", choices=["huggingface", "blender", "canva"])
    parser.add_argument("--env-dir", type=Path, default=Path(".mocha/creative/envs"))
    parser.add_argument("--apply", action="store_true", help="Authorize local package downloads and install.")
    parser.add_argument("--force-bpy", action="store_true", help="Install bpy even if Blender CLI exists (e.g., failed render probe).")
    args = parser.parse_args()
    failed = False
    for item in dict.fromkeys(args.providers):
        try:
            print(install(item, args.env_dir, args.apply, args.force_bpy))
        except RuntimeError as exc:
            print(f"{item}: {exc}", file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
