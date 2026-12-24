from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
REGISTRY = json.loads((ROOT / "providers.json").read_text(encoding="utf-8"))


def venv_python(root: Path, name: str) -> Path:
    return root / name / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def isolated_python(root: Path, name: str) -> Path:
    candidate = venv_python(root, name)
    return candidate if candidate.is_file() else Path(sys.executable)


def module_available(python: Path, module: str) -> bool:
    try:
        result = subprocess.run(
            [str(python), "-c", f"import {module}"],
            capture_output=True, timeout=30, check=False,
        )
        return result.returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def executable(name: str) -> str | None:
    return shutil.which(name)


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def run_checked(command: list[str], timeout: int = 300) -> None:
    try:
        result = subprocess.run(command, capture_output=True, timeout=timeout, check=False)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise RuntimeError(f"Command could not complete: {type(exc).__name__}") from None
    if result.returncode:
        raise RuntimeError(f"Command failed (exit {result.returncode}); inspect locally without publishing credentials.")
