---
name: the-pour
description: Build the complete product with the chosen design.
---
# the-pour

Read the frozen brief, bar, design decision and asset manifest. Use one primary builder for consistency. Select the simplest stack that can preserve visual ambition, functionality, accessibility and security. Build the full primary journey and agreed pages/features, not a superficial dashboard or landing page. Implement meaningful interactions, responsive layouts, loading/empty/error states, realistic data labeled as such, and backend functionality where required. Validate untrusted input on the server, protect secrets and configure security headers.

Reuse the approved assets and visual system. Read [frontend tooling](../../../tools/frontend/README.md). Install only capabilities selected in the design decision, using reviewed exact versions and the existing package manager. Review dependencies, lockfile and licenses; use the official registry workflow for individual Magic UI components, never a prefab template as creative direction. Prefer distinct responsibilities if GSAP and Motion coexist. Keep accessible native controls and useful content outside canvas/WebGL when necessary; lazy-load heavy scenes, preserve mobile performance, and implement reduced-motion and no-WebGL fallbacks. Test the actual interactive feature with test_libraries.py and app-specific browser tests; package installation alone is not a pass. Do not replace the design with a generic component template or add decorative filler. If design or assets need substantial changes, return to the relevant earlier stage and record the change; do not weaken BAR.md.

Run on localhost:3000 by default, document installation, configuration, start command and any alternate port. Smoke-test the main journey and commit the working app. Keep evidence separate from public assets. No claims of quality until taste-test.
