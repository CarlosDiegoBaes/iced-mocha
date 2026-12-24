# 02 — goth eyeshadow storefront

Reported by the owner from a single run per condition with the prompt “make me a website for a grunge goth eyeshadow brand”. No raw site archives or judge transcripts supplied for this entry. Two improvement rounds. Claude judges, not human judges.

| Metric | Vanilla (Long Wake) | iced mocha (Dregs) |
|---|---:|---:|
| Mean design score, 3 blind judges | 7.52 | 7.02 |
| Blind design preference | 3 | 0 |
| Shopper usefulness, 1 judge | 5 | 9 |
| Lighthouse performance, five pages | 72–100 | 100 |
| Axe | one type on four of five pages | 0 |
| Build time | 18.5 min | ~103 min |
| Tokens | 163k | at least 1.49M, excluding orchestrator |

Vanilla was judged more faithful to grunge goth across pages: blackletter typography, photocopy grain and an interactive eye. Iced mocha's worn-to-metal pans and logo were original, but inner-page art direction drifted toward tidy craft branding and drawn eyes looked amateur. Iced mocha was a more complete working demo shop, including checkout, contact and synthetic shade illustrations across skin tones. Vanilla lacked a working checkout. The revised pending quantity test caught a real defect and the final iced mocha build reportedly ordered five correctly.

References were Lethal Cosmetics, Isamaya and Necromancy Cosmetica (different strengths); measured mobile medians over ten pages across five brands: Lighthouse performance 61, LCP 5.55s, CLS 0.087, SEO 92. Local builds do not establish live-site performance parity. Browser and agent preflight succeeded on the user's Chrome. A researcher accidentally clicked an empty newsletter subscribe control; it was rejected, with nothing entered or submitted. Future competitor research should not submit forms.

Limitations: one run each, medium judge confidence, no human blind judgment, task selection favored iced mocha on skin tone and quantity, and the orchestrator had read vanilla's summary before choosing the iced mocha direction. Cost/time comparisons include unequal orchestration. Neither a general creative win nor an industry-parity claim. Result: design loss, technical/shop improvement.

Follow-up: preserve the creative process that worked on coffee; ground style references in the exact requested aesthetic, prototype inner pages, require a visual threshold and separate alignment gates, choose real image models for realistic subjects, compare alternatives and switch weak asset approaches. Build a functioning setup/discovery/probe toolchain rather than relying on unavailable tools or procedural substitutes.
