# frontend tools

These are optional creative engineering capabilities, not a default stack. Read the brief and design decision first. Choose an interaction because it expresses the product or helps the user, not because a library offers a fashionable effect.

| Library | Use |
|---|---|
| [p5.js](https://p5js.org/reference/) | Generative typography, canvas artwork, expressive data visualization |
| [Three.js](https://threejs.org/docs/) | Interactive 3D product models, materials, scenes, camera movement |
| [GSAP](https://gsap.com/docs/v3/) | Art-directed timelines, scroll-driven narrative, coordinated choreography |
| [Motion](https://motion.dev/docs/quick-start) | Interface state transitions, gestures and layout motion; React integration where appropriate |
| [Magic UI](https://magicui.design/docs/installation) | Individual editable React components when they genuinely fit the visual system |

## Select and install

Research the official library documentation, version, license and project compatibility. Start with native CSS, DOM and browser APIs when sufficient; don't sacrifice the chosen design just to minimize dependencies. Avoid redundant GSAP/Motion responsibilities. With an existing npm project, inspect current manifests and run:

```sh
python tools/frontend/install_libraries.py --project path/to/app three@<reviewed-version>
python tools/frontend/install_libraries.py --project path/to/app three@<reviewed-version> --apply
```

Replace placeholders with reviewed exact versions. The installer plans first and only mutates the project with --apply, installs exact npm package versions with lifecycle scripts disabled and preserves the project's npm lockfile. It refuses to replace other package managers; use their native commands with exact versions and review permission/security implications. For both GSAP and Motion, provide --motion-justification explaining distinct responsibilities. Review the manifest and lockfile diff and run the dependency audit; a missing audit does not equal a pass. Don't add a package that doesn't serve the final product.

### Magic UI

Magic UI components are registry source, not a single npm runtime package. Do not convert a plain site to React just to use Magic UI. On an existing compatible React/shadcn project, inspect the selected official registry item's source, licenses, dependency list and CLI version before applying:

```sh
python tools/frontend/install_libraries.py --project path/to/app --magic-component dither --shadcn-version <reviewed-version>
python tools/frontend/install_libraries.py --project path/to/app --magic-component dither --shadcn-version <reviewed-version> --reviewed-component --apply
```

The installer restricts the URL to the official registry and pins the shadcn CLI. Installation executes that reviewed CLI and writes component source; review its entire diff before use. It will not intentionally overwrite existing components or initialize a new stack. If the CLI requires interaction, resolve it explicitly, not through forced overwrites. See [official registry workflow](https://magicui.design/docs/mcp). Adapt component styles to the approved brand; never import a full template or stock hero as the creative direction.

## Verify

```sh
python tools/frontend/test_libraries.py --project path/to/app three
python tools/frontend/test_libraries.py --project path/to/app three --url http://localhost:3000 --target '[data-product-view]' --click '[data-cycle-product]' --expect '[data-selected-product]' --webgl-fallback --fallback-target '[data-product-poster]'
```

The second command is an example: use selectors for real, non-destructive app features and an actual expected state unique to the completed interaction (not a selector already visible). Provide Python Playwright and Chromium in the environment; if missing, set up the official browser toolchain where authorized, or use the connected browser and save equivalent raw evidence. The helper captures screenshots at three widths, normal and reduced motion, and optionally disables WebGL to exercise the fallback. It blocks external resource requests intentionally; use local authorized assets. Package checks alone do not verify that animation or graphics work. Independently inspect the motion, actual state transitions, keyboard and touch behavior, errors, frame stability, reduced motion, loading, context-loss handling, relevant performance and fallback content. Use the frozen BAR.md, not a library count or screenshots alone. Keep persistent semantic controls outside canvas/WebGL when needed for accessibility. Dispose of rendering loops/listeners/resources, lazy-load below-fold heavy scenes, and keep scroll/navigation usable. Test both cold load and warmed interactions. Preserve meaningful controls and readable content when animation or graphics are unavailable.

Run repository tests with `python -m unittest discover -s tests -v`. Real installs and browser probes are separate from unit tests. See tests/evidence/frontend-probe for the initial install evidence.
