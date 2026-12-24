# does it make nicer things?

Compare vanilla Claude Code, reference-grounded Claude, Claude with creative generation tools, and iced mocha in full. Start with rough prompts in the same niche; use the same model and equivalent starting environments. Repeat each condition on different prompts and runs. Test complete products locally, normally on port 3000, in separate workspaces.

Primary measures: blind human preference on comparable screenshots and journeys, quality relative to verified niche leaders, originality, product completeness, and technical correctness. Use the frozen rubric and raw test evidence. Randomize anonymized screenshot order; don't tell judges which condition produced a site. Report ties as no win. Record costs, tokens, and duration, but do not reward cheapness over quality. Let iced mocha use its full workflow in the initial comparison, then add budget-matched runs to isolate whether added resources explain improvements. Disclose capability differences and unavailable measurements.

## comparative judging

[Blind five-judge protocol](JUDGING.md): three design judges, two usability/function judges, fixed visual weights and anchors, independently frozen tasks, randomized blinding, and documented limitations.

## results

- [01 — coffee storefront (preliminary)](01-coffee-storefront.md): four blind Claude judges preferred iced mocha; technical audit tie, with functional and mobile defects. One run per condition, no measured competitors or independent in-workflow review.

- [02 — goth eyeshadow storefront (preliminary)](02-goth-eyeshadow.md): vanilla won blind design judging 3–0; iced mocha won shopper usefulness and technical checks. Reported results; raw artifacts not supplied.

- [03 — experimental architecture studio (preliminary)](03-architecture-studio.md): vanilla won design 3–0; iced mocha won usefulness 2–0 and most reported technical checks. Original comparison dashboard and 14 screenshots included; runnable builds and raw logs not supplied.
