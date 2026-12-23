---
name: taste-test
description: Test, compare and improve with independent judges.
---
# taste-test

Use fresh agents who did not build the product. Provide only the running product, frozen BRIEF.md/BAR.md, visual rubric and comparable reference screenshots, not builder reasoning. Judges report evidence and do not edit code.
- Technical: run Lighthouse mobile, axe, keyboard inspection, secrets and dependency checks, server validation/security header checks where applicable, console/error/link/form tests and responsive checks at 375/768/1440px.
- Visual: compare equivalent screenshots side by side, score the frozen rubric and identify the three biggest evidenced gaps.
- Product: inspect feature completeness and usefulness against real niche expectations.
- User: complete the primary action on mobile and desktop, recording failures and friction.
- Adversarial: identify shortcuts, superficial functionality, fake metrics, missing states and untested claims.

Save raw tool output, screenshots, conditions and findings. Separate pass, fail, not applicable and not measured. If checks cannot run, never invent results. The builder fixes the largest gap first; go back to design or asset generation when that is the real cause. Commit each round, rerun every applicable check, and undo a round that changes a previously passing check to failing.

Log scores, gaps, proposed fix, actual change, costs and results in .mocha/ROUNDS.md. Stop when all applicable targets pass with no major visual gap, two consecutive rounds bring no improvement, five improvement rounds are reached, or an explicit limit is reached. Report .mocha/EVAL.md with competitor-versus-product table, raw evidence, visual judgments, remaining gaps and unmeasured checks. Never claim parity on failed targets or missing essential evidence. Human makes final design call.
