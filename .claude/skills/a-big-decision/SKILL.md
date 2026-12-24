---
name: a-big-decision
description: Choose a design direction that earns its place.
---
# a-big-decision

Read ORDER.md and NO-PAR.md. Analyze each verified product individually: identity, typography, hierarchy, composition, spacing, imagery, graphics, information architecture, interactions, motion, mobile behavior, functional depth, and weaknesses. Explain what makes it great using screenshot and interaction evidence. Study relevant human-designed work outside the niche too, with source URLs.

Explore two distinct approaches:
- Innovation: address a real unmet need or improve a known weak point through an original design.
- Synthesis: select the strongest proven principles from references and combine them into a coherent, safe, solid original product. Do not reproduce exact interfaces.

Determine the actual image direction from verified human-designed visual references. Default to tested image models for representational imagery; no procedural/vector fallback for image slots, even in prototypes presented for design approval. Read [the image gate](../../../tools/creative/IMAGE-GATE.md). Freeze image slots and quality conditions in the brief and BAR; image quality is an independent gate, not just 10% of the weighted score.

Create rendered visual prototypes of the homepage and at least one representative inner page for both, using realistic content and actual layout. Freeze the user's exact aesthetic words as explicit design requirements. A fresh reviewer independently verifies originality, unmistakable alignment with each word, consistency between pages, and convincing asset direction using the reference screenshots. Each is a distinct pass/fail gate: reject a direction that fails any one even if its concept is novel. Rework the direction until all four pass, or report the blocker. Prototypes may be disposable; no production application code. A fresh reviewer compares them against real references, names weaknesses with evidence, and challenges the tradeoff. Pick innovation, synthesis, or a deliberate hybrid based on user needs and visual quality, not ease of implementation. Plan creative interactions using [optional frontend capabilities](../../../tools/frontend/README.md): p5.js for generative artwork, Three.js for real-time 3D, GSAP for choreography, Motion for UI transitions, and selectively reviewed Magic UI components. Use actual motion/interaction prototypes in a disposable workspace where they matter; do not mandate effects or packages. Document why the experience needs an interaction, which library (or native browser API) provides it, how it serves the brief, mobile/reduced-motion/keyboard behavior, and a functional fallback. Judge the interaction against real references, not a description or library count. Reject generic layouts, visual filler, unnecessary cards, and meaningless decoration when they don't serve the product; no blanket bans.

Write .mocha/A-BIG-DECISION.md explaining qualities per reference, alternatives, screenshots, chosen approach, rejected ideas, rationale, and design system. Write .mocha/BRIEF.md with audience, primary action, pages, features, real copy, scope, assumptions and art direction. Freeze .mocha/BAR.md before production: compare equivalent surfaces under the same conditions, using the median of three measured competitors or the following floor, whichever is stricter:
- Mobile Lighthouse performance >=90; LCP <2.5s; CLS <0.1; SEO >=95.
- Zero serious/critical axe violations; full keyboard use.
- No exposed secrets; server validation where applicable; security headers; zero high/critical dependency issues.
- All links, forms and error states work; zero console errors.
- No broken layout at 375, 768 and 1440px, including non-default interactive states, longest supported text and expanded controls.
- All required niche-specific journeys and business pages pass their frozen functional acceptance cases. Verify the actual resulting state, not just a successful click or confirmation message.

Use the [BAR template](../../../templates/BAR.md) for the functional and responsive test matrix. Reconcile the page inventory from ORDER.md with NO-PAR.md before freezing BRIEF.md. Add concrete cases for every agreed feature, input option and important state, including invalid inputs, boundaries and recovery. Use safe test fixtures, no real orders or destructive actions.

For unmeasured competitor checks retain the floor and disclose missing evidence. Distinguish not measured from not applicable. Define a visual rubric: identity/originality 20%, typography/hierarchy 15%, composition/spacing 15%, interaction/motion 10%, graphics/imagery 10%, consistency 10%, mobile 10%, information architecture 10%. Set a visual passing target before building: at least 8/10 on the weighted rubric, or the median of three independently assessed comparable references if stricter, with all four creative alignment gates passing. Use the same rubric and evidence for each page. Compare screenshots and equivalent journeys with cited evidence; subjective ratings are not objective technical metrics. A high average never excuses failed aesthetic alignment or weak important assets. Distinguish a missing reference score from zero. No fabricated evidence or lowering targets later.

Present BRIEF, BAR, and chosen direction for approval before production unless the user explicitly waived this gate.
