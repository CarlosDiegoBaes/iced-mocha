# ROUNDS
External cost: $0 in every round. Token use was not available to the agent. **All judging was done by the builder; independence not established.** Visual scores are one agent's opinion, not measurements.

## Baseline (round 0) · raw/round-0
Met the technical bar on the first run. Visual self-score 82. Gaps found:
1. First screen never said "coffee"; loudness was undefined on the home page.
2. Phone: the spoon handle blocked taps on Hum when Whistle was chosen (1 of 56 pairs), and the table had no link to a coffee's page.
3. Home CLS 0.088, just under the limit. Handle covered wide names. Empty band under the bar at 1440. 1px overflow at 320px.

## Round 1 · raw/round-1
Proposed and done: new support line, loudness explained by the tins, touch grabs only the round end of the spoon, "See Whistle" link, names moved left of the handle, fixed-width headline words, taller table, compact subscribe list on phones.
Result: taps missed 1 to 0 of 56; home CLS 0.088 to 0.010 (one run). Visual 86. No regressions. 320px overflow remained.
BRIEF change: the support line gained "Eight coffees, roasted to order." The frozen brief is unedited; this is the record.

## Round 2 · raw/round-2
Largest gap (adversarial): a coffee page gave a tuned recipe, but its link opened the generic one with different numbers.
Done: recipe pages take their ratio, heat and grind from the coffee; a test checks all eight agree. Two-column shop and larger bowls on tablets. 320px overflow fixed.
**Failure found inside this round:** home CLS was 0.182 in one of three runs, over the 0.1 bar. Cause: a script-added class swapped the no-JavaScript wording after first paint and moved the table. Replaced with a CSS scripting query. Rechecked with slowed fonts and script: worst home value 0.014, worst anywhere 0.061.
Result: visual 88. All targets pass.

Stopped here: two rounds is the run's limit, and all applicable targets pass.
