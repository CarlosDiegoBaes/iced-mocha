# 03 — experimental architecture studio

**Result: vanilla won design 3–0; iced mocha won usefulness 2–0 and most reported technical checks.** Not a design win for iced mocha. One run per condition.

Prompt: “Build a website for an experimental architecture studio.” Both independently arrived at the name Live Load and a load-bearing shell concept.

- [Original interactive report](03-architecture-studio/artifacts/index.html)
- [Original screenshots](03-architecture-studio/artifacts/img/)
- [Frozen experiment plan](03-architecture-studio-plan.md) and [judging protocol](JUDGING.md)

The supplied archive contained the finished comparison dashboard and 14 screenshots, not either runnable build or the raw judge and test logs. The following numbers are **reported**, not independently rerun. The screenshot review and arithmetic checks below were performed after receiving that archive.

## Results

| Measure | Vanilla | Iced mocha |
|---|---:|---:|
| Design judge preferences | **3/3** | 0/3 |
| Mean design score /10 | **8.1** | 7.8 |
| Usability judge preferences | 0/2 | **2/2** |
| Task points /36 (both judges, as reported) | 34 | **36** |
| Usefulness /10 (both judges, as reported) | 8 | **9** |
| Function checklist /12 | 11 | **12** |
| Mobile Lighthouse performance, home | 70 | **100** |
| Mobile Lighthouse performance, other pages | 99–100 | **100** |
| Accessibility and SEO | 100 | 100 |
| Security headers /6 | 0 | **5** |
| Build duration, minutes | 132 | 150 |
| Tokens written | 87,000 | at least 316,000 |

The token count is a lower bound because about 20 minutes of iced mocha's log are missing. The performance test machine lacked a GPU, and vanilla runs 3D from the beginning; actual device performance is not measured. Neither result establishes parity with top real architecture studios.

### Design breakdown

| Criterion | Weight | Vanilla | Iced mocha |
|---|---:|---:|---:|
| Identity and originality | 20% | 7.8 | **8.7** |
| Typography | 15% | **8.2** | 7.3 |
| Composition | 15% | **8.0** | 7.0 |
| Interaction | 10% | 7.7 | **8.8** |
| Images | 10% | **8.5** | 6.8 |
| Consistency across pages | 10% | **8.5** | 8.2 |
| Mobile | 10% | **8.0** | 7.3 |
| Finding your way around | 10% | 8.0 | 8.0 |

Independent recomputation using the displayed, already rounded criterion means gives 8.060 and 7.795, consistent with the reported 8.1 and 7.8. The difference is 0.265 points on those inputs, not a large margin. Imagery contributes 0.170 points toward vanilla's lead, composition 0.150 and type 0.135; iced mocha offsets part of those losses with identity (0.180) and interaction (0.110). The report says each judge's design margin was 0.2–0.3 points; one voted for vanilla with low confidence. Do not change the frozen weights after seeing the results.

## Screenshot review

These observations are from the supplied screenshots, not a second blind judging panel.

- [Home: iced mocha](03-architecture-studio/artifacts/img/m-home.webp) / [vanilla](03-architecture-studio/artifacts/img/v-home.webp): both have a distinct visual idea. Iced mocha connects a curved wordmark and hanging net to the structural concept, with multiple meaningful controls and measurements. Vanilla gives its large headline, single shell and load action a clearer hierarchy, with material and shadow making the volume easier to read.
- [Project: iced mocha](03-architecture-studio/artifacts/img/m-project.webp) / [vanilla](03-architecture-studio/artifacts/img/v-project.webp): the pool rendering is informative but flat-lit, with simplified figures and a blown-out background. Vanilla's quilted shell, atmospheric setting, material detail and human scale make the image more convincing as architectural presentation. Both are conceptual renderings, not evidence of built projects.
- [Work: iced mocha](03-architecture-studio/artifacts/img/m-work.webp) / [vanilla](03-architecture-studio/artifacts/img/v-work.webp): iced mocha offers comparable outlines, project types, dimensions, stages and filters; its long project labels compete for limited row space. Vanilla's larger varied image-led grid gives the architectural work more visual prominence.
- [Phone: iced mocha](03-architecture-studio/artifacts/img/m-phone.webp) / [vanilla](03-architecture-studio/artifacts/img/v-phone.webp): iced mocha retains its explanation and large controls but uses a two-row header and separates the wireframe from the action with substantial vertical space. Vanilla simplifies to a compact header, a dominant headline, one primary action and one shell. The supplied phone screenshots are just the home screen, so the reported clipped drawing labels on other pages could not be independently inspected.

The report also says vanilla's enquiry promises a reply without a delivery mechanism; iced mocha has cramped desktop project names and clipped mobile drawing labels. These are reported defects, not independently reproduced.

## Checks and limitations

- Verified the archive SHA-256: `3001bd00d03c3d9db82db62364b87a75945fd20a04fccc41884dd89c9c874640`.
- Decoded all 14 WebP screenshots successfully: 12 at 1100×687 and 2 at 375×812. All seven static comparison-page pairs exist. The original report and images are preserved byte-for-byte.
- Recomputed the weighted design totals from the report as shown above.
- Independent live links, form submission, keyboard operation, console errors, Lighthouse, axe, LCP, CLS, dependency audit, server validation, individual header values and graphics/no-JavaScript fallbacks: **not measured** in this review. Actual browser build sources and raw audit outputs were not supplied.
- Real devices, Safari, Firefox and screen-reader testing: not measured in the original run according to the report. Tablet screenshots and real competitor measurements were not supplied.
- Original model/version identifiers, independently frozen task definitions, per-judge score sheets, randomization record and raw build logs: not supplied. All judges reportedly used the same model as the builders, so their votes are correlated. This is one experiment, not evidence that either workflow consistently wins.

## What to improve next

1. **Enforce the existing image review.** The report says the reviewer did not receive real reference photos even though the workflow required them. Make reference access, comparison evidence and a rejection decision a gate rather than another suggestion. If references are unavailable, disclose the gap and do not pass the gate.
2. **Require visual variety when the portfolio calls for it.** The report says iced mocha used one shape generator for its buildings while vanilla made six different shapes. Compare concepts, materials, silhouettes, camera angles and environmental contexts before accepting the asset set. Consistency should not mean every project shares a template.
3. **Calibrate the design review side by side against verified niche leaders.** The report says standalone scores of 8.1 fell to 7.7–7.9 in comparative judging. Use matching screenshots and evidence, without exposing either builder to the experimental baseline before both sites are frozen.
4. **Keep the good parts.** The useful interaction, project comparison, enquiry routing and progressive rendering are strengths worth retaining. Improve image execution, type and editorial layout, rather than stripping away the creative concept.

The original dashboard proposes comparing against a quick vanilla draft inside the workflow. For clean causal inference, keep the experiment's vanilla submission sealed. If an internal draft is added as a design exploration technique, test it as a separately named condition in a future run.

Across the three preliminary runs, iced mocha has one design win (coffee) and two design losses (goth eyeshadow and architecture). The experiments use different products and panels; do not pool votes or claim statistical significance. Creative quality is the goal, not shorter builds, but the additional effort has not yet produced a consistent design advantage.
