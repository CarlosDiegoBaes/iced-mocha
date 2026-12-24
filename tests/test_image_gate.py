from __future__ import annotations

import hashlib
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest
import zlib

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "creative"))
from check_image_gate import check


def png(color: int) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(bytes([0, color, 0, 0]))) + chunk(b"IEND", b""))


class ImageGateTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / "ref1.png").write_bytes(png(100))
        (self.root / "ref2.png").write_bytes(png(101))
        (self.root / "review.md").write_text("fixture")
        candidates = []
        for i in range(3):
            data = png(i)
            (self.root / f"{i}.png").write_bytes(data)
            (self.root / f"{i}.json").write_text(json.dumps({
                "task": "text-to-image", "provider": "fixture", "model": "fixture/model",
                "sha256": hashlib.sha256(data).hexdigest(),
            }))
            candidates.append({"path": f"{i}.png", "receipt": f"{i}.json", "model": "fixture/model"})
        self.item = {
            "slot": "home hero", "method": "image-model", "reason": "editorial imagery", "main": True,
            "references": [{"url": f"https://example.com/{i}", "path": f"ref{i}.png"} for i in (1, 2)],
            "reviewer": "independent-fixture", "review": "review.md", "approved": True,
            "candidates": candidates, "selected": "0.png",
        }

    def verify(self):
        return check(self.root, {"images": [self.item]})

    def test_valid_evidence(self):
        self.assertEqual(self.verify(), 1)

    def test_vector_rejected(self):
        self.item["method"] = "svg"
        with self.assertRaises(ValueError):
            self.verify()

    def test_missing_reference_rejected(self):
        self.item["references"].pop()
        with self.assertRaises(ValueError):
            self.verify()

    def test_missing_candidate_rejected(self):
        self.item["candidates"].pop()
        with self.assertRaises(ValueError):
            self.verify()

    def test_3d_receipt_not_generator(self):
        p = self.root / "0.json"
        data = json.loads(p.read_text())
        data["task"] = "3d-render"
        p.write_text(json.dumps(data))
        with self.assertRaises(ValueError):
            self.verify()

    def test_tampered_candidate(self):
        (self.root / "0.png").write_bytes(png(99))
        with self.assertRaises(ValueError):
            self.verify()

    def test_failed_review(self):
        self.item["approved"] = False
        with self.assertRaises(ValueError):
            self.verify()

    def test_no_images_needs_review(self):
        with self.assertRaises(ValueError):
            check(self.root, {"images": []})
        self.assertEqual(check(self.root, {"images": [], "no_images_reason": "plain data form",
                                           "inventory_review": "review.md"}), 0)


if __name__ == "__main__":
    unittest.main()
