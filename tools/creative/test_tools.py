from __future__ import annotations

import argparse
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

from common import ROOT, write_json
from discover_tools import discover
from generate_assets import png_info


def probe(command: list[str], asset: Path) -> dict:
    try:
        done = subprocess.run(command, capture_output=True, timeout=660, check=False)
        if done.returncode:
            return {"status": "failed", "exit_code": done.returncode}
        return {"status": "artifact verified", "asset": str(asset), **png_info(asset)}
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        return {"status": "failed", "error_type": type(exc).__name__}


def main() -> int:
    p = argparse.ArgumentParser(description="Save real image smoke tests; zero successful tools is a failure.")
    p.add_argument("--env-dir", type=Path, default=Path(".mocha/creative/envs"))
    p.add_argument("--output-dir", type=Path, default=Path(".mocha/creative/probes"))
    p.add_argument("--hf-model", help="Reviewed model ID; remote test may incur costs.")
    p.add_argument("--hf-provider", default="auto")
    p.add_argument("--allow-remote", action="store_true")
    p.add_argument("--license-confirmed", action="store_true")
    p.add_argument("--require", action="append", default=[], help="Require a successful named provider.")
    p.add_argument("--external", nargs=3, action="append", default=[], metavar=("PROVIDER", "PNG", "JOB"))
    args = p.parse_args()
    # Keep every run separate rather than confusing stale output with a new success.
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    out = args.output_dir / stamp
    out.mkdir(parents=True)
    found = discover(args.env_dir)
    records = {}
    base = [sys.executable, str(ROOT / "generate_assets.py")]
    if found["executables"]["blender"] or found["blender"]["bpy"]:
        path = out / "blender.png"
        records["blender"] = probe([*base, "blender", "--env-dir", str(args.env_dir), "--output", str(path)], path)
    else:
        records["blender"] = {"status": "unavailable"}
    if all(found["huggingface"].values()) and args.hf_model and args.allow_remote and args.license_confirmed:
        path = out / "huggingface.png"
        records["huggingface"] = probe([*base, "huggingface", "--env-dir", str(args.env_dir),
            "--model", args.hf_model, "--inference-provider", args.hf_provider,
            "--prompt", "Original studio photograph of a plain blue ceramic cup on cream paper, soft side light",
            "--width", "512", "--height", "512", "--allow-remote", "--license-confirmed",
            "--output", str(path)], path)
    else:
        records["huggingface"] = {"status": "not tested", "reason": "SDK, credentials, reviewed model or spending/license approval missing"}
    records["canva"] = {"status": "not tested", "reason": "Generate via active Canva connector and supply its exported PNG and job evidence."}
    for n, (provider, source, job) in enumerate(args.external):
        if provider in ("blender", "huggingface"):
            p.error("Native external names must not replace direct adapter checks.")
        path = out / f"external-{n}.png"
        records[provider] = probe([*base, "record-external", "--source", source, "--output",
                                  str(path), "--provider", provider, "--job", job], path)
        if records[provider]["status"] == "artifact verified":
            records[provider]["provenance"] = "caller-reported native MCP job"
    verified = {name for name, result in records.items() if result["status"] == "artifact verified"}
    passed = bool(verified) and set(args.require) <= verified
    report = {"status": "pass" if passed else "blocked", "results": records,
              "required": args.require, "verified_artifacts": sorted(verified),
              "note": "Artifact integrity is not visual quality or proof of external provenance. Review actual outputs."}
    write_json(out / "report.json", report)
    print(json.dumps(report, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
