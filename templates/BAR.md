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

## Triple shot — exceed expectations

Freeze three distinct substantial outcomes beyond an ordinary interpretation of the original request. Include visual craft and a meaningful primary-user outcome; select the third from verified niche needs. A higher target for an existing feature counts; extra features alone do not. Use actual benchmark evidence where available; never invent baseline measurements. Aim for a 3× improvement only where the unit and comparable baseline make that meaningful. All three must pass independent review without breaking the existing requirements or exceeding explicit limits.

| Outcome | Baseline expectation / measured reference | Stretch target | User benefit | Frozen acceptance method | Result / evidence |
|---|---|---|---|---|---|
| Visual craft | | | | | |
| Primary journey | | | | | |
| Niche-specific excellence | | | | | |

Do not lower the stretch targets after freezing. Report failures or unmeasured outcomes as such, even when the basic product passes.

## Visual evaluation

Target at least 9/10 on the existing weighted rubric, or the median of three independently rated comparable references if stricter. The scale and scoring anchors are unchanged; this is a stricter target, not permission to inflate ratings.

Use the frozen design rubric in a-big-decision. Apply the [image gate](../tools/creative/IMAGE-GATE.md) independently: all visual slots inventoried; actual reference pixels, valid generation evidence and fresh review; main image candidates compared at native size and intended crop; each selected image at least 8/10 with no material defect. No code-drawn stand-ins for image-model assets. Run check_image_gate.py before production and at final evaluation. Image failure blocks a pass regardless of the weighted average. Record independent judges, equivalent screenshots, major gaps and rationale. Subjective ratings are not technical measurements.

## Disposition

Pass / fail / not applicable / not measured for each check. Technical scores do not override functional failures. No parity claim if targets fail or essential evidence is missing.
