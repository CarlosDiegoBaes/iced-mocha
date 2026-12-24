from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit

from install_libraries import REGISTRY


def installed_versions(project: Path, names: list[str]) -> dict:
    if any(name not in REGISTRY or REGISTRY[name]["package"] is None for name in names):
        raise ValueError("Only npm libraries can be verified by package inspection. Test Magic UI components in the app.")
    if not (project / "package.json").is_file():
        raise ValueError("Expected package.json.")
    result = subprocess.run(["npm", "ls", "--depth=0", "--json"], cwd=project,
                            capture_output=True, text=True, timeout=45, check=False)
    data = json.loads(result.stdout)
    deps = data.get("dependencies", {})
    return {"npm_ls_exit": result.returncode,
            "libraries": {name: {"installed": bool(deps.get(name, {}).get("version"))
                                  and not deps.get(name, {}).get("missing", False)
                                  and not deps.get(name, {}).get("invalid", False),
                                  "version": deps.get(name, {}).get("version")}
                          for name in names}}


def local_url(url: str) -> bool:
    p = urlsplit(url)
    return p.scheme in ("http", "https") and p.hostname in ("localhost", "127.0.0.1", "::1") and not p.username and not p.password


def browser_check(url: str, target: str, output: Path, click: str | None = None,
                  expect: str | None = None, webgl_fallback: bool = False, fallback_target: str | None = None) -> list[dict]:
    if not local_url(url):
        raise ValueError("Browser smoke checks target only a local test application.")
    if bool(click) != bool(expect):
        raise ValueError("Provide both --click and --expect for a test interaction.")
    if webgl_fallback and not fallback_target:
        raise ValueError("--webgl-fallback requires --fallback-target.")
    from playwright.sync_api import sync_playwright
    checks = []
    with sync_playwright() as p:
        for mode in ("normal", "reduced-motion", *(["no-webgl"] if webgl_fallback else [])):
            args = ["--disable-webgl"] if mode == "no-webgl" else []
            browser = p.chromium.launch(args=args)
            try:
                for width in (375, 768, 1440):
                    page = browser.new_page(viewport={"width": width, "height": 900},
                                            reduced_motion="reduce" if mode == "reduced-motion" else "no-preference")
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
                    try:
                        page.route("**/*", lambda route: route.continue_() if local_url(route.request.url) else route.abort())
                        response = page.goto(url, wait_until="domcontentloaded", timeout=15000)
                        if not response or response.status >= 400:
                            raise ValueError("Local page failed to load.")
                        page.locator(fallback_target if mode == "no-webgl" else target).first.wait_for(state="visible", timeout=8000)
                        if click and expect:
                            if page.locator(expect).first.is_visible():
                                raise ValueError("Expected resulting state already visible before the click.")
                            page.locator(click).first.click(timeout=5000)
                            page.locator(expect).first.wait_for(state="visible", timeout=5000)
                        page.evaluate("document.fonts.ready")
                        page.wait_for_timeout(250)
                        overflow = page.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
                        shot = output / f"{mode}-{width}.png"
                        page.screenshot(path=str(shot), animations="allow")
                        checks.append({"mode": mode, "width": width, "status": "fail" if errors or overflow else "pass",
                                       "overflow": overflow, "errors": errors, "screenshot": str(shot)})
                    except Exception as exc:
                        checks.append({"mode": mode, "width": width, "status": "fail",
                                       "error": type(exc).__name__, "errors": errors})
                    finally:
                        page.close()
            finally:
                browser.close()
    return checks


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify selected packages and optionally exercise a real local page.")
    parser.add_argument("libraries", nargs="*")
    parser.add_argument("--project", type=Path, default=Path("."))
    parser.add_argument("--url")
    parser.add_argument("--target", help="Visible meaningful feature or fallback selector")
    parser.add_argument("--click", help="Non-destructive test control selector")
    parser.add_argument("--expect", help="Visible selector indicating expected resulting state")
    parser.add_argument("--webgl-fallback", action="store_true")
    parser.add_argument("--fallback-target", help="Visible accessible fallback selector")
    parser.add_argument("--output", type=Path, default=Path(".mocha/frontend"))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    report = {"package_check": "not measured", "browser_check": "not measured"}
    passed = bool(args.libraries or args.url)
    try:
        if args.libraries:
            versions = installed_versions(args.project, args.libraries)
            report["package_check"] = versions
            passed &= versions["npm_ls_exit"] == 0 and all(x["installed"] for x in versions["libraries"].values())
        if args.url:
            if not args.target:
                raise ValueError("--url requires --target.")
            checks = browser_check(args.url, args.target, args.output, args.click, args.expect, args.webgl_fallback, args.fallback_target)
            report["browser_check"] = checks
            passed &= all(x["status"] == "pass" for x in checks)
    except Exception as exc:
        report["failure"] = f"{type(exc).__name__}: {exc}"
        passed = False
    report["status"] = "pass" if passed else "blocked or failed"
    report["note"] = "Package presence is not proof of working graphics. Browser smoke checks do not replace interaction, motion, accessibility or design review."
    (args.output / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
