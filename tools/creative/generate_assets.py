from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import struct
import sys
import tempfile
import zlib
from pathlib import Path

from common import ROOT, executable, isolated_python, module_available, run_checked, write_json


def png_info(path: Path) -> dict:
    data = path.read_bytes()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Expected a PNG image.")
    pos, width, height, image_data, ended = 8, 0, 0, False, False
    while pos + 12 <= len(data):
        length = int.from_bytes(data[pos:pos + 4], "big")
        end = pos + 12 + length
        if end > len(data):
            raise ValueError("Truncated PNG.")
        kind, payload = data[pos + 4:pos + 8], data[pos + 8:end - 4]
        if zlib.crc32(kind + payload) != int.from_bytes(data[end - 4:end], "big"):
            raise ValueError("Invalid PNG checksum.")
        if kind == b"IHDR" and pos == 8 and length == 13:
            width, height = struct.unpack(">II", payload[:8])
        if kind == b"IDAT" and length:
            image_data = True
        if kind == b"IEND":
            ended = length == 0 and end == len(data)
            break
        pos = end
    if not (width and height and image_data and ended):
        raise ValueError("Incomplete PNG.")
    try:
        from PIL import Image
    except ImportError:
        pass
    else:
        with Image.open(path) as img:
            img.verify()
        with Image.open(path) as img:
            img.load()
    return {"width": width, "height": height, "bytes": len(data),
            "sha256": hashlib.sha256(data).hexdigest()}


def ensure_new(path: Path) -> None:
    if path.exists() or path.is_symlink() or path.with_suffix(path.suffix + ".json").exists():
        raise ValueError(f"Refusing to overwrite existing asset or receipt: {path}")
    path.parent.mkdir(parents=True, exist_ok=True)


def blender_command(env_dir: Path, script: Path, args: list[str]) -> list[str]:
    if executable("blender"):
        return ["blender", "--background", "--disable-autoexec", "--factory-startup",
                "--python-exit-code", "1", "--python", str(script), "--", *args]
    return [str(isolated_python(env_dir, "blender")), str(script), *args]


def render_blender(output: Path, env_dir: Path, scene: Path | None = None) -> dict:
    ensure_new(output)
    if output.suffix.lower() != ".png":
        raise ValueError("Blender output must be .png.")
    if scene is not None and (not scene.is_file() or scene.suffix.lower() != ".blend"):
        raise ValueError("Provide an existing, approved local .blend file.")
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        temp = Path(tmp) / "render.png"
        script = ROOT / ("blender_render.py" if scene else "blender_smoke.py")
        args = [str(scene.resolve()), str(temp.resolve())] if scene else [str(temp.resolve())]
        try:
            run_checked(blender_command(env_dir, script, args), timeout=600)
            info = png_info(temp)
        except (RuntimeError, OSError, ValueError):
            python = isolated_python(env_dir, "blender")
            if not executable("blender") or not module_available(python, "bpy"):
                raise
            temp.unlink(missing_ok=True)
            run_checked([str(python), str(script), *args], timeout=600)
            info = png_info(temp)
        shutil.copyfile(temp, output)
    record = {"provider": "blender", "task": "3d-render", "synthetic": True,
              "scene": str(scene) if scene else "diagnostic geometry", "asset": str(output), **info}
    write_json(output.with_suffix(output.suffix + ".json"), record)
    return record


def hf_generate(args: argparse.Namespace) -> dict:
    if not args.allow_remote or not args.license_confirmed:
        raise ValueError("Remote inference requires approved spending and confirmed model/provider license.")
    token = os.environ.get("HF_TOKEN")
    if not token:
        raise ValueError("HF_TOKEN is missing; authenticate without putting tokens in commands or files.")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", args.model):
        raise ValueError("Use a reviewed Hugging Face model ID (owner/model), not an arbitrary endpoint URL.")
    if not re.fullmatch(r"[A-Za-z0-9_-]+", args.inference_provider):
        raise ValueError("Invalid provider name.")
    if args.task.startswith("image-to-") and (not args.reference or not args.reference.is_file()):
        raise ValueError("Image-conditioned generation requires an authorized local reference image.")
    output = args.output
    ensure_new(output)
    video = args.task.endswith("video")
    if output.suffix.lower() != (".mp4" if video else ".png"):
        raise ValueError("Use .mp4 for video or .png for image.")
    if video and (not executable("ffmpeg") or not executable("ffprobe")):
        raise ValueError("Video requires installed FFmpeg and ffprobe to strip audio and verify the result.")
    from huggingface_hub import InferenceClient
    client = InferenceClient(provider=args.inference_provider, token=token, timeout=180)
    kwargs = {"prompt": args.prompt, "model": args.model}
    if args.reference:
        kwargs["image"] = args.reference.read_bytes()
    if args.task == "text-to-image":
        kwargs["width"], kwargs["height"] = args.width, args.height
    method = getattr(client, args.task.replace("-", "_"), None)
    if method is None:
        raise ValueError("Installed SDK lacks this task; choose a supported verified adapter.")
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        temporary = Path(tmp) / output.name
        try:
            result = method(**kwargs)
        except Exception as exc:
            raise RuntimeError(f"Remote inference failed ({type(exc).__name__}); inspect the provider locally.") from None
        if video:
            raw = Path(tmp) / "raw.mp4"
            raw.write_bytes(result)
            run_checked(["ffmpeg", "-nostdin", "-v", "error", "-i", str(raw),
                         "-map", "0:v:0", "-an", "-c:v", "copy", str(temporary)])
            run_checked(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(temporary),
                         "-map", "0:v:0", "-f", "null", "-"])
            info = {"bytes": temporary.stat().st_size,
                    "sha256": hashlib.sha256(temporary.read_bytes()).hexdigest(), "silent": True}
        else:
            result.save(temporary, format="PNG")
            info = png_info(temporary)
        shutil.copyfile(temporary, output)
    record = {"provider": "huggingface", "inference_provider": args.inference_provider,
              "model": args.model, "task": args.task, "synthetic": True, "asset": str(output),
              "reference": str(args.reference) if args.reference else None, **info}
    write_json(output.with_suffix(output.suffix + ".json"), record)
    return record


def record_external(source: Path, output: Path, provider: str, job: str) -> dict:
    """Validate exported native MCP output; the caller must verify its provenance."""
    ensure_new(output)
    if output.suffix.lower() != ".png" or not job.strip() or not provider.strip():
        raise ValueError("External image must be exported as PNG with provider and job evidence.")
    info = png_info(source)
    shutil.copyfile(source, output)
    record = {"provider": provider, "job_evidence": job, "task": "external-image",
              "synthetic": True, "provenance": "caller-reported native tool output",
              "asset": str(output), **info}
    write_json(output.with_suffix(output.suffix + ".json"), record)
    return record


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Generate real assets using supported creative tools.")
    subs = p.add_subparsers(dest="command", required=True)
    b = subs.add_parser("blender")
    b.add_argument("--output", type=Path, required=True)
    b.add_argument("--scene", type=Path, help="Approved local blend file; omit only for diagnostic render.")
    b.add_argument("--env-dir", type=Path, default=Path(".mocha/creative/envs"))
    h = subs.add_parser("huggingface")
    h.add_argument("--model", required=True)
    h.add_argument("--inference-provider", default="auto")
    h.add_argument("--task", choices=["text-to-image", "image-to-image", "text-to-video", "image-to-video"], default="text-to-image")
    h.add_argument("--prompt", required=True)
    h.add_argument("--reference", type=Path)
    h.add_argument("--width", type=int, default=768)
    h.add_argument("--height", type=int, default=768)
    h.add_argument("--output", type=Path, required=True)
    h.add_argument("--env-dir", type=Path, default=Path(".mocha/creative/envs"))
    h.add_argument("--allow-remote", action="store_true")
    h.add_argument("--license-confirmed", action="store_true")
    e = subs.add_parser("record-external")
    e.add_argument("--source", type=Path, required=True)
    e.add_argument("--output", type=Path, required=True)
    e.add_argument("--provider", required=True)
    e.add_argument("--job", required=True, help="Non-secret completed job identifier or evidence description.")
    return p


def main() -> int:
    args = parser().parse_args()
    try:
        if args.command == "blender":
            result = render_blender(args.output, args.env_dir, args.scene)
        elif args.command == "huggingface":
            target = isolated_python(args.env_dir, "huggingface")
            if target.absolute() != Path(sys.executable).absolute():
                os.execv(str(target), [str(target), str(Path(__file__).resolve()), *sys.argv[1:]])
            if args.task.startswith("text-to-") and args.reference:
                raise ValueError("Use an image-to-* task with a reference.")
            if not (64 <= args.width <= 2048 and 64 <= args.height <= 2048):
                raise ValueError("Image dimensions must be 64–2048 pixels.")
            result = hf_generate(args)
        else:
            result = record_external(args.source, args.output, args.provider, args.job)
        print(json.dumps(result, indent=2))
        return 0
    except (ValueError, RuntimeError) as exc:
        print(str(exc), file=sys.stderr)
    except Exception as exc:
        print(f"Generation failed: {type(exc).__name__}. Check the provider locally; no secret-bearing exception logged.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
