# Blind comparative judging

Protocol supplied by the project owner during experiment 03. Reuse it for future comparisons; freeze task definitions, scoring rules and any amendments before either build is inspected. This is the comparative experiment panel, not the builder's in-workflow taste-test review.

## Panel and blinding

Use five fresh independent agents: three design judges and two usability/function judges. None built either site. Judges cannot see one another's scores or builder reasoning. Record model/version and judge IDs. Do not let judging agents read source code or guess which condition produced what.

Freeze both submissions before judging. Present the sites as A and B at neutral addresses; randomize and vary presentation order between judges, retaining the mapping privately until all results are locked. Give equal time and equivalent access, viewports and browser conditions to both sites. Every judge gets both live sites; design judges also get matching screenshots at desktop, tablet and phone sizes (375, 768, 1440 px). Capture equivalent pages and states. Keep test data separate and reset state between judges. Do not perform real purchases or submit real external forms.

## Design panel (3 judges)

Rate each criterion from 0 to 10, using the following weights:

| Criterion | Weight |
|---|---:|
| Identity and originality | 20 |
| Typography | 15 |
| Composition | 15 |
| Interaction | 10 |
| Images | 10 |
| Consistency across pages | 10 |
| Mobile | 10 |
| Finding your way around | 10 |
| Total | 100 |

The weighted score out of 10 is sum(criterion score × criterion weight) / 100. Score A and B separately, preserve criterion-level scores and rationale, and report the average weighted score across the three judges for each site.

Fixed anchors: 5 = competent template; 7 = good professional work; 8 = award-shortlist quality; 9 or more = rare exceptional work. These are qualitative calibration anchors, not verified award outcomes.

Each judge independently picks A, B or tie and reports confidence and evidence for the choice. Report vote counts and individual choices separately from weighted scores; do not silently replace preference with the numeric average. Ties are not wins. Document disagreement between the weighted rubric and overall preference without adjusting weights after seeing results.

## Usability and function panel (2 judges)

A separate independent agent writes the same nine niche-specific tasks and the twelve-part functional checklist before either site is finished. Freeze them before inspection; the experiment orchestrator should not read the tasks until both builds are sealed. Use the identical tasks on both sites. For architecture, example tasks include understanding the studio, comparing projects, sending a test enquiry, finding jobs and recovering from a mistake; do not require unrelated functionality merely to fill the checklist.

Each usability judge completes all nine tasks on desktop and phone and assigns 0–2 points per task per device (36 possible points per site, per judge). Define expected observable outcomes and partial-credit criteria before judging. Record the task, device, expected result, actual result, points, friction and evidence.

Run the same 12-part functional checklist for both sites, including forms, links, keyboard use, functionality without JavaScript and without 3D. Record pass, fail, not applicable or not measured for each check, with evidence. Do not infer functionality from a success message or award credit for an untested case. Note faults and severity.

Separately give each site a usefulness score out of 10. If the two sites are less than one point apart and no important task or serious fault separates them, the usability result is a tie. Preserve both judges' scores and reasons, task totals, and function results. Report disagreements rather than inventing a consensus. Keep design, usefulness, functional correctness and technical benchmarks separate.

## Evidence and interpretation

Once all five reports are frozen, reveal the condition mapping. Save raw judge reports, criterion scores, task/checklist definitions, randomized order, screenshots, model identifiers, time allowance, and limitations. Report unavailable evidence explicitly. Add human blind comparison when possible; AI preference alone is not a validated human taste benchmark.

Known weaknesses:
- All five judges in experiment 03 use the same AI model as both builders. Their correlated tastes limit the strength of agreement.
- Concealing builder identity is imperfect: visual distinctions can still make condition guesses possible. Judges must not try to infer them.
- The owner observed that images are only 10% of the score, yet all three design judges cited imagery among their main reasons for preferring vanilla. Treat this as a post-hoc calibration observation, not a reason to alter the frozen scoring or claim a final overall outcome. Test any revised weights prospectively in a separate experiment.

No final experiment 03 results are recorded here; the usability/function judges were still working when this protocol was supplied.
