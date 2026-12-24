from __future__ import annotations

import argparse
import json
import os
import struct
import sys
import tempfile
import unittest
import zlib
from pathlib import Path
from unittest.mock import patch

TOOLS = Path(__file__).resolve().parents[1] / "tools" / "creative"
sys.path.insert(0, str(TOOLS))
from generate_assets import png_info, record_external, hf_generate, blender_command
from install_tools import install
from discover_tools import discover
from test_tools import probe


def png() -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"\x00\xff\x00\x00")) + chunk(b"IEND", b""))


class CreativeToolsTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.image = self.root / "source.png"
        self.image.write_bytes(png())

    def test_png_validates_and_hashes(self):
        self.assertEqual(png_info(self.image)["width"], 1)
        self.assertEqual(len(png_info(self.image)["sha256"]), 64)

    def test_truncated_png_rejected(self):
        self.image.write_bytes(png()[:-1])
        with self.assertRaises(ValueError):
            png_info(self.image)

    def test_fake_png_rejected(self):
        self.image.write_text("not an image")
        with self.assertRaises(ValueError):
            png_info(self.image)

    def test_external_receipt_does_not_claim_verified_provenance(self):
        output = self.root / "canva.png"
        result = record_external(self.image, output, "canva", "job-1")
        self.assertEqual(output.read_bytes(), self.image.read_bytes())
        self.assertIn("caller-reported", result["provenance"])
        self.assertTrue(json.loads(output.with_suffix(".png.json").read_text())["synthetic"])
        with self.assertRaises(ValueError):
            record_external(self.image, output, "canva", "job-2")

    def test_external_missing_job_rejected(self):
        with self.assertRaises(ValueError):
            record_external(self.image, self.root / "test.png", "canva", "")

    def test_install_plan_does_not_execute(self):
        with patch("install_tools.run_checked") as runner:
            self.assertIn("--apply", install("huggingface", self.root, False))
            runner.assert_not_called()

    def test_install_uses_allowlisted_packages(self):
        with patch("install_tools.run_checked") as runner, patch("install_tools.module_available", return_value=True):
            self.assertIn("installed", install("huggingface", self.root, True))
            command = runner.call_args_list[-1].args[0]
            self.assertIn("huggingface_hub==1.2.3", command)
            self.assertIn("--only-binary=:all:", command)
            self.assertIn("https://pypi.org/simple", command)

    def test_discovery_never_returns_token(self):
        with patch.dict(os.environ, {"HF_TOKEN": "private-test-secret"}), patch("discover_tools.module_available", return_value=False):
            result = discover(self.root)
        self.assertTrue(result["huggingface"]["token_present"])
        self.assertNotIn("private-test-secret", json.dumps(result))

    def test_remote_requires_explicit_authorization(self):
        with self.assertRaises(ValueError):
            hf_generate(argparse.Namespace(allow_remote=False, license_confirmed=True))

    def test_remote_rejects_missing_token(self):
        with patch.dict(os.environ, {"HF_TOKEN": ""}):
            with self.assertRaises(ValueError):
                hf_generate(argparse.Namespace(allow_remote=True, license_confirmed=True))

    def test_remote_rejects_arbitrary_model_endpoint(self):
        with patch.dict(os.environ, {"HF_TOKEN": "fake"}):
            with self.assertRaises(ValueError):
                hf_generate(argparse.Namespace(allow_remote=True, license_confirmed=True, model="https://example.com"))

    def test_hf_mocked_image_call_writes_verified_asset(self):
        import types
        from unittest.mock import Mock
        image = Mock()
        def save(path, format):
            Path(path).write_bytes(png())
        image.save.side_effect = save
        client = Mock()
        client.text_to_image.return_value = image
        fake = types.SimpleNamespace(InferenceClient=Mock(return_value=client))
        args = argparse.Namespace(allow_remote=True, license_confirmed=True, model="owner/model",
            inference_provider="auto", task="text-to-image", reference=None, prompt="cup",
            width=512, height=512, output=self.root / "hf.png")
        with patch.dict(sys.modules, {"huggingface_hub": fake}), patch.dict(os.environ, {"HF_TOKEN": "fake"}):
            result = hf_generate(args)
        client.text_to_image.assert_called_once_with(prompt="cup", model="owner/model", width=512, height=512)
        self.assertEqual(result["width"], 1)
        self.assertNotIn("fake", json.dumps(result))

    def test_blender_disables_autoexec(self):
        with patch("generate_assets.executable", return_value="/bin/blender"):
            command = blender_command(self.root, Path("scene.py"), ["test.png"])
        self.assertIn("--disable-autoexec", command)

    def test_probe_rejects_success_without_artifact(self):
        self.assertEqual(probe([sys.executable, "-c", "pass"], self.root / "missing.png")["status"], "failed")


if __name__ == "__main__":
    unittest.main()
