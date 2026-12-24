# A-BIG-DECISION

Evidence limit: references were readable as text only (see NO-PAR.md). Their typography, spacing, motion and mobile behaviour were **not seen**, so nothing is claimed about them. The "fresh reviewer" was the same agent: **independence not established**.

## What each reference does well (structure and function)
| | Onyx | Square Mile | Tim Wendelboe |
|---|---|---|---|
| Great | Depth you can check: recipe with timer, roast colour, cost against market | Buy from the grid; four plain filters; exact recipe | Restraint: eight coffees; the grower comes first |
| IA | Broad, 24 home sections | Shallow, coffee is one click | Shallow, farms are first-class |
| Weak | Choosing help is buried in the footer | Rest is mentioned without days | Cards have no tasting notes, so no comparison |
| Look, motion, mobile | not seen | not seen | not seen |

## Outside the niche
- Allpress Flavour Finder by Gladeye (https://gladeye.com/work/allpress-flavour-finder): two taste axes people touch. An event and campaign tool, separate from buying. Lesson: two axes are enough. Difference here: the axes *are* the shop front and end in a purchase.
- Trade (https://www.drinktrade.com/): matches on acidity, body and notes, behind a quiz. Lesson: expose the scores rather than hide them behind questions.
- The cupping table itself: bowls in a grid, one spoon, everyone slurping loudly.

## Prototypes (rendered)
- **A, innovation** `prototypes/a-innovation.html`, shots `proto-a-innovation-{1440,375}.png`. A cupping table seen from above. Position is meaning: quiet to loud, fruit to cocoa. A coffee's name gets wider and heavier the louder it tastes.
- **B, synthesis** `prototypes/b-synthesis.html`, shots `proto-b-synthesis-{1440,375}.png`. Square Mile's direct grid and filters, Onyx's facts, Wendelboe's short range.

### Review
- A answers "which of these is for me?" before any reading. Faults seen: quiet names collapse to illegible at label size; headline runs off at 1440; headline eats 30% of the phone and pushes the tool down; bowls collide on a phone.
- B is quick to scan and buy, but could belong to any roaster and gives no help choosing.

## Decision: deliberate hybrid
A is the home page and the identity; B's grid and filters are the shop page, carrying the loudness type. Function comes from the references, the choosing tool is new.
Fixes required: width floor for small labels, headline fitted to the viewport, a two-line phone headline, hand-checked phone positions.

New and useful:
1. **The table**: move the spoon, the nearest coffee answers with notes, price and a buy button.
2. **Loudness type**: name width = intensity, 1 to 10, everywhere a coffee is named, always with the number in text.
3. **Ready dates**: each coffee turns rest time into real calendar dates.

Rejected: quiz (hides the logic), dark espresso-and-gold look, cream paper with serif, fake reviews or scores, sourcing price tables (would be invented numbers).

## Design system
- **Colour:** table blue #8FB3E8 (coffee brown is its complement, so the coffee is the richest thing on screen), pale #E6EEFA, white, ink #24100C, cherry #C8281A for selection and errors only. One tin colour per coffee.
- **Type:** Anybody (variable, width 50–150) for names and headings; Hanken Grotesk for reading.
- **Shape:** square-cut controls; circles belong to bowls. No card boxes: tins sit on colour.
- **Motion:** spoon follows, chosen bowl lifts, name changes width. All off under reduced motion.
- **Images:** Blender renders from one camera and one light.
