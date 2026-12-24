from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "frontend"))
from install_libraries import plan, plan_magic_component
from test_libraries import installed_versions, local_url


class FrontendToolsTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.project = Path(self.temp.name)
        (self.project / "package.json").write_text("{}")

    def test_plan_exact_allowlisted_packages(self):
        command = plan(self.project, ["three@0.180.0", "p5@2.0.0"])
        self.assertIn("--ignore-scripts", command)
        self.assertIn("--save-exact", command)
        self.assertEqual(command[-2:], ["three@0.180.0", "p5@2.0.0"])

    def test_reject_unknown_or_unpinned(self):
        for name in ["p5@latest", "p5@^2.0.0", "random@1.0.0", "magic-ui@1.0.0", "three@https://example.com"]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                plan(self.project, [name])

    def test_conflicting_animation_libraries(self):
        with self.assertRaises(ValueError):
            plan(self.project, ["gsap@3.13.0", "motion@12.0.0"])
        self.assertIn("motion@12.0.0", plan(self.project, ["gsap@3.13.0", "motion@12.0.0"], "separate timeline and layout"))

    def test_existing_motion_conflict(self):
        (self.project / "package.json").write_text('{"dependencies":{"motion":"12.0.0"}}')
        with self.assertRaises(ValueError):
            plan(self.project, ["gsap@3.13.0"])

    def test_no_replacement_of_package_manager(self):
        (self.project / "pnpm-lock.yaml").touch()
        with self.assertRaises(ValueError):
            plan(self.project, ["p5@2.0.0"])

    def test_installed_version_and_missing(self):
        output = json.dumps({"dependencies": {"p5": {"version": "2.0.0"}, "three": {"missing": True}}})
        with patch("test_libraries.subprocess.run", return_value=subprocess.CompletedProcess([], 1, output, "")):
            result = installed_versions(self.project, ["p5", "three"])
        self.assertTrue(result["libraries"]["p5"]["installed"])
        self.assertFalse(result["libraries"]["three"]["installed"])
        self.assertEqual(result["npm_ls_exit"], 1)

    def test_magic_ui_component_is_reviewed_registry_item(self):
        (self.project / "package.json").write_text('{"dependencies":{"react":"19.0.0"}}')
        (self.project / "components.json").write_text("{}")
        command = plan_magic_component(self.project, "dither", "3.0.0")
        self.assertIn("--package=shadcn@3.0.0", command)
        self.assertEqual(command[-1], "https://magicui.design/r/dither.json")
        with self.assertRaises(ValueError):
            plan_magic_component(self.project, "https://example.com", "3.0.0")
        with self.assertRaises(ValueError):
            plan_magic_component(self.project, "dither", "latest")

    def test_local_only(self):
        for url in ["http://localhost:3000/", "http://127.0.0.1:3000", "http://[::1]:3000"]:
            self.assertTrue(local_url(url))
        for url in ["https://example.com", "http://localhost.example.com", "file:///tmp/site", "http://secret@localhost"]:
            self.assertFalse(local_url(url))


if __name__ == "__main__":
    unittest.main()
