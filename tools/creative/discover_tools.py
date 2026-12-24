from __future__ import annotations

import argparse
import json
import os
import platform
import re
import subprocess
import sys
from pathlib import Path

from common import executable, isolated_python, module_available, write_json


def discover(root: Path, list_mcp: bool = False) -> dict:
    hp = isolated_python(root, "huggingface")
    bp = isolated_python(root, "blender")
    result = {
        "platform": platform.platform(),
        "python": platform.python_version(),
        "executables": {name: bool(executable(name)) for name in
                        ("blender", "ffmpeg", "ffprobe", "claude", "python3.11", "nvidia-smi")},
        "huggingface": {"sdk": module_available(hp, "huggingface_hub"),
                        "pillow": module_available(hp, "PIL"),
                        "token_present": bool(os.environ.get("HF_TOKEN"))},
        "blender": {"bpy": module_available(bp, "bpy")},
        "native_mcp": {"status": "inspect active session tools", "servers": []},
    }
    if list_mcp and executable("claude"):
        try:
            check = subprocess.run(["claude", "mcp", "list"], capture_output=True,
                                   text=True, timeout=45, check=False)
            servers = []
            for line in check.stdout.splitlines():
                match = re.match(r"^([A-Za-z0-9_-]{1,80}):.*?(Connected|Failed to connect|Needs authentication)\s*$", line)
                if match:
                    servers.append({"name": match[1], "status": match[2]})
            result["native_mcp"] = {"status": "listed, not generation-tested" if check.returncode == 0
                                    else "list failed", "servers": servers}
        except (OSError, subprocess.TimeoutExpired):
            result["native_mcp"]["status"] = "list unavailable"
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Inventory creative capabilities without leaking credentials.")
    parser.add_argument("--env-dir", type=Path, default=Path(".mocha/creative/envs"))
    parser.add_argument("--output", type=Path, default=Path(".mocha/creative/discovery.json"))
    parser.add_argument("--list-mcp", action="store_true")
    args = parser.parse_args()
    result = discover(args.env_dir, args.list_mcp)
    write_json(args.output, result)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
