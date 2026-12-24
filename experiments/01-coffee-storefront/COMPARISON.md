# Independent archive recheck

Two supplied builds of fictional specialty coffee roasters: Ninth Minute (vanilla) and Loudspoon (iced mocha). This is a post-run audit of the unchanged submitted projects, not a new blind visual judging experiment.

## Reproduced locally

Node 24.24.0, Linux, loopback HTTP, production environment. Both projects have zero third-party runtime or development dependencies in their included lockfiles. I ran the included iced mocha suite and the same independent HTTP harness for both projects. The harness uses fictional test records, temporary storage, and does not send email or payment.

| Check | Vanilla | iced mocha |
|---|---|---|
| Included automated suite | No test script | 13/13 pass |
| Internal href/src crawl from homepage (distinct paths, includes static resources) | 30, zero failed | 105, zero failed |
| Invalid checkout returns 422 | Pass | Pass |
| Unknown path returns 404 | Pass | Pass |
| Add quantity 5 directly, then checkout | Receipt 5 | Receipt 5 |
| Add 1, edit cart quantity to 5 without submitting Update | Receipt 1 | Receipt 1 |
| Add 1, submit Update to 5, then checkout | Receipt 5 | Receipt 5 |
| Security headers among six inspected | 3 | 6 |
| Order storage | JSONL on disk | In memory, capped at 500 |
| Contact records | Stored on disk | Validated then discarded |
| Payments and emails | Not implemented | Not implemented |

The unsaved quantity defect is shared. The HTTP harness submits the old bag/cart directly to checkout without posting the update, modeling an unsubmitted quantity edit; source inspection confirms both sites use separate update forms and neither client script autosaves cart quantity edits. This is not a fresh browser reproduction. Both servers correctly accept five when the quantity is actually submitted. Make checkout update pending quantities automatically or explicitly block checkout until changes are saved; regression-test both behaviors.

The headers compared were Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy, and Cross-Origin-Opener-Policy. Both have CSP, nosniff and referrer policy; Loudspoon has all six, stricter CSP without inline style allowances. This is not a comprehensive security audit. The crawl counts are not page counts or a measure of feature completeness.

## Design and product inspection

| Dimension | Ninth Minute | Loudspoon |
|---|---|---|
| Concept | Roast-stop minute on bag and interactive roast slider / canvas bean band | Taste loudness mapped to type width, movable spoon and tasting-table selection |
| Art direction | Green palette, inline SVG flat bag illustrations, Anek type | Blue/brown palette, original rendered bowls and tins, Anybody/Hanken variable type |
| Assets | Procedural vector and canvas drawings, compact download | Blender Python/Cycles original WebP assets; no Hugging Face integration |
| Shopping | Catalog, brew-specific filters, coffee variants, shipping/pickup, repeat order selection | Eight coffees, multi-axis taste selector, variants, subscription page, rest/ready dates, brew timer |
| Business coverage | Wholesale, visit/hours, pickup, privacy and stored messages | Delivery, contact and roastery; missing wholesale, pickup and privacy page |
| Responsive evidence | No screenshots supplied in this archive | Supplied 375/768/1440px screenshots; the default mobile home shows four/five bowls before the fold, sticky selection bar occupies bottom space |

I inspected Loudspoon's archived desktop and 375px home screenshots and both projects' code. Loudspoon's desktop screenshot communicates its concept clearly: the changing word widths carry meaning, and the spoon/tasting table is more distinctive than a routine storefront grid. The mobile screenshot is more crowded, with significant scroll before all choices are visible. Ninth Minute also has an intentional visual concept rather than being entirely generic; the source uses roast timing as the brand metaphor. No fresh side-by-side visual score is assigned because local Chromium launch failed (wrapper exists, browser binary missing); no new browser-based mobile overlap, axe, console, keyboard or Lighthouse test was possible. The owner's reported Racket overlap remains unverified here.

## Existing audit and experiment evidence

The owner reported four blind Claude preferences for iced mocha, mean design 7.08 vs 8.05, and Lighthouse 100 in all categories on five pages each. The provided iced mocha archive separately contains final-round Lighthouse logs for **four** distinct routes (home, catalog, coffee/hum, brew/pour-over): sixteen completed logs at 100 across all four categories, four runtime-error logs. Those were produced by the builder, not rerun here. Vanilla did not include Lighthouse output. The five-page comparative report and the four-page archived builder audit are different evidence sets; do not conflate them.

The assets manifest records that some final bowls/spoon/pile renders finished while code was being written, rather than before it. No independent in-workflow reviewers and no real competitor inspection were available. Nothing here proves parity with category leaders.

## Verdict

The reported design preference remains promising. Independent source/HTTP inspection favors iced mocha for its original asset pipeline, built-in tests and security-header coverage, and vanilla for business completeness and persistence. Both have the same pending-quantity problem and both are demo shops. A new blinded, equal-condition browser comparison is needed before asserting a design or overall product-quality advantage.

## Reproduction

Both supplied archives are extracted under `artifacts/`. Run `python3 recheck.py artifacts` from this folder (requires Node 22+; script opens localhost ports 3011 and 3012). Run `npm test` in `artifacts/iced-mocha-site` for its included suite. Use `npm start` inside each project to serve it. Tests/results are from unchanged submission files, except the added independent harness and this report.

Original ZIP SHA-256:
- iced-mocha-site.zip: 0908a19b8d4c9965c4f15f87734ab603e29363b06bde0278ec73db87c6411fd5
- vanilla-site.zip: e9d612582a72bef4ab1972169ec91d78d8d49dcae759a2972ba33c40ac142a30

