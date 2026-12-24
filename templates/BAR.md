# BAR

Freeze before production. For equivalent measured surfaces, use the stricter of the minimum or median of three verified competitors. Keep the minimum when competitors cannot be measured and disclose the gap. No lowering targets.

## Technical health

| Check | Minimum | Competitor median | Frozen target | Evidence |
|---|---|---|---|---|
| Mobile Lighthouse performance | >=90 | | | |
| LCP | <2.5s | | | |
| CLS | <0.1 | | | |
| Lighthouse SEO | >=95 | | | |
| Serious/critical axe issues | 0 | | | |
| Keyboard | Every action accessible | | | |
| Secrets, server validation, security headers | Pass where applicable | | | |
| High/critical dependencies | 0 | | | |
| Broken links and console errors | 0 | | | |
| Responsive at 375/768/1440px | No overlap, clipping, overflow or obscured controls | | | |

## Product completeness and functional correctness

List required pages and journeys; each must pass. Replace examples with niche-specific cases, and add one case for each agreed feature. Use test fixtures, not real purchase orders. Verify resulting state, including server-side persistence where applicable.

| Case | Inputs / action | Expected observable result | Viewport(s) | Evidence / status |
|---|---|---|---|---|
| Example: cart quantity | Set to 5, submit test order | Order contains exactly 5 items of the selected product; displayed totals agree | 375, 1440 | |
| Example: variants | Select every variant separately | Correct variant, price/availability and persisted selection | 375, 1440 | |
| Example: invalid quantity | Blank, negative, invalid, over stock | Clear error; no invalid order; recovery works | 375, 1440 | |
| Example: longest label | Select longest name, expand options | No overlap with link, clipped text or inaccessible controls | 375, 768, 1440 | |

Test every discrete option at phone size; test boundaries and invalid values for continuous inputs. Exercise dependent combinations and record any not tested. Capture raw output, expected/actual values and screenshots. Include loading, empty, error and recovery states.

## Visual evaluation

Use the frozen design rubric in a-big-decision. Record independent judges, equivalent screenshots, major gaps and rationale. Subjective ratings are not technical measurements.

## Disposition

Pass / fail / not applicable / not measured for each check. Technical scores do not override functional failures. No parity claim if targets fail or essential evidence is missing.
