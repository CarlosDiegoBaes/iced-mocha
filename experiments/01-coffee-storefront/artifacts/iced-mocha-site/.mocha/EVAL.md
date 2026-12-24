# EVAL
Conditions: 2026-12-24, localhost, `NODE_ENV=production`, Node 22, Chrome with Lighthouse 13 default mobile throttling, axe-core with WCAG 2.2 A/AA and best-practice rules. Loopback has no real network delay. Judge = builder, so **independence not established**.

## Against the bar
| Check | Target | Loudspoon | References (all three) | Status |
|---|---|---|---|---|
| Mobile performance | >= 90 | 100 on 4 pages, every completed run | not measured | pass |
| LCP | < 2.5 s | 0.8 to 1.8 s (lab) | not measured | pass |
| CLS | < 0.1 | 0 to 0.010; worst with slowed assets 0.061 | not measured | pass |
| SEO | >= 95 | 100 | not measured | pass |
| axe, any severity | 0 serious | 0 violations, 18 URLs x 3 widths | not measured | pass |
| Keyboard | full journey | home to order confirmation | not measured | pass |
| Secrets | 0 | none found (pattern scan) | not applicable | pass |
| Server validation | all forms | bag, checkout, contact; prices never taken from the browser | not measured | pass |
| Security headers | present | CSP without inline code, nosniff, frame, referrer, permissions | not measured | pass |
| High/critical dependencies | 0 | no dependencies | not applicable | pass |
| Links and assets | all work | crawled from the home page by the test suite | not measured | pass |
| Console errors | 0 | 0, except the browser's own line for a deliberate 404 | not measured | pass |
| Layout | 375/768/1440 | no overflow; also 320px and 200% zoom | not measured | pass |

Lighthouse reliability: 4 of the final 20 runs, and 3 earlier ones, died with `NO_NAVSTART`, a trace-recording error. They hold no performance data and are not counted as passes. Raw files are kept for six of the seven. The first three-run batch of round 2, which held the seventh and the failing CLS 0.182 run, was overwritten when the fix was retested; its figures survive only in ROUNDS.md. Every page has at least 2 completed final runs.

Other checks: 13 of 13 automated tests; buying without JavaScript; touch drag; 56 of 56 bowl-to-bowl taps; timer start, pause, end; reduced motion.

## Visual judgment (builder's own opinion)
| Criterion | Weight | Score |
|---|---|---|
| Identity and originality | 20 | 18.5 |
| Typography and hierarchy | 15 | 14 |
| Composition and spacing | 15 | 12.5 |
| Interaction and motion | 10 | 9 |
| Graphics and imagery | 10 | 9 |
| Consistency | 10 | 9 |
| Mobile | 10 | 8 |
| Information architecture | 10 | 8 |
| **Total** | 100 | **88** |

Side-by-side comparison with references: **not measured**, no reference screenshots could be taken. **No claim of parity with any reference is made.**

## Against references, functions only (from page text)
| | Onyx | Square Mile | Wendelboe | Loudspoon |
|---|---|---|---|---|
| Visual taste finder on home | none seen | none seen | none seen | yes |
| Rest given as dates | none seen | mentions rest, no days | none seen | yes |
| Brew timer | yes | none seen | not seen | yes |
| Price paid to farmers | yes | none seen | not seen | no, and says why |
| Real coffee, real reviews, real checkout | yes | yes | yes | **no** |

## Remaining gaps
1. No verified reference comparison and no independent judge or user.
2. Demo only: no payment, email, stock, accounts or saved orders; no rate limiting.
3. On a phone, Doorbell, Brass and Racket start below the first screen.
4. On phones and tablets the handle still lies across a neighbouring bowl, though taps go through.
5. The quietest names are thin at small sizes; the width is limited to stay readable.
6. Not tested: Safari, Firefox, real devices, screen reader software.
