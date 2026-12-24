# 01 — coffee storefront

Preliminary experiment, reported by the project owner. One prompt and one run per condition. Raw logs, screenshots, exact prompt, judge transcripts, and model identifiers were not supplied with this report; the results below are reported rather than independently reproduced.

| Metric | Vanilla Claude | iced mocha |
|---|---:|---:|
| Design score, mean of 3 judges | 7.08 | 8.05 |
| Shopper usefulness, 1 judge | 7 | 8 |
| Lighthouse (5 pages each) | 100 in all 4 categories | 100 in all 4 categories |
| Accessibility violations | 0 | 0 |
| Build time | 10 min | 65 min |
| Tokens | 156k | 283k |

All four blind Claude judges preferred iced mocha (medium confidence). Design mean improved 0.97 points, ~13.7% relative. Build time was 6.5x; tokens ~1.81x. Lighthouse tied; functional correctness was not established as tied.

## What worked

- Consistent typography concept: louder coffees get wider lettering.
- 3D tins were preferred over vanilla's flat bags.
- Vanilla's cart bug was reproduced by the owner: ordering five bags placed an order for one.

## What fell short

- At phone size, "Racket" overlapped its own link; the builder's testing missed it.
- Crowded mobile home screen and blotchy shadows.
- Vanilla had more complete business coverage: wholesale, pickup, hours and privacy page.

## Limits

- One prompt and one run per condition; Claude judges, not human judges.
- iced mocha could not launch independent agents; the builder judged itself during the workflow.
- Real roaster sites could not be opened in a browser; competitors were not measured.
- Not a verified industry-parity result or a demonstrated generalizable quality advantage.

## Changes prompted by this run

Preflight independent agents and browser access; stop if unavailable. Verify real niche leaders before design. Inventory business pages and primary journeys. Freeze niche-specific acceptance cases, test non-default choices at phone size, and check submitted quantities and resulting state rather than just the success screen.

## Next experiment

Proposed prompt: "Build an incident investigation platform for cybersecurity analysts." Compare vanilla Claude and iced mocha with the same model and prompt in separate clean workspaces, collect raw outputs and screenshots, and use blind judges. Test information architecture, interaction, functionality and technical health without relying on product photography. Record capability differences and costs; do not optimize for token savings. Repeat before claiming a consistent win. No results yet.

## Independent archive recheck

[Both submitted projects and new comparison](01-coffee-storefront/COMPARISON.md). The HTTP recheck found the same pending cart quantity weakness in both builds. Iced mocha's included tests passed 13/13; no new browser-based measurements were possible. The original reported design preference is unchanged.
