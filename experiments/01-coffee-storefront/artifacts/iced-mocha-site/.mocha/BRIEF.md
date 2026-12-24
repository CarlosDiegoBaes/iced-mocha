# BRIEF (frozen before production)
**Loudspoon** is a fictional specialty roaster. Named for the slurp off a cupping spoon.

**Audience:** home brewers who know what they like but not the vocabulary; gift buyers.
**Primary action:** choose a coffee by taste, add it to the bag, place a (demo) order.

## Pages
| Path | Job |
|---|---|
| / | Table finder, ready-dates explainer, tins, subscription and brew links |
| /coffee | All eight, filters (brew method, taste, decaf), sort |
| /coffee/:slug (8) | Notes, loudness, size, grind, ready dates, facts, recipe link, neighbours |
| /subscribe | Coffee or roaster's choice, grind, amount, frequency; adds to bag |
| /brew, /brew/:method (4) | Recipe that scales, step timer |
| /roastery | Name, how loudness is scored, roasting stages, sourcing |
| /delivery | Roast days, delivery, rest, returns |
| /contact | Server-validated form |
| /bag, /checkout, /order/:id | Bag, demo checkout, confirmation with ready dates |
| 404, 500 | Useful ways back |

## Real copy
Headline: "How loud do you like it?" · Support: "Drag the spoon. The nearest coffee answers."
Loudness: "how much flavour arrives at once: acidity, sweetness, body and ferment together."
Ready section: "Fresh isn't the same as ready."

## Scope and assumptions
- Demo checkout: takes no card details and says so. Orders are held in memory only.
- US addresses, USD. Free delivery from $45, else $6.
- Roasts Monday and Thursday; assumed 3 days from roast to door.
- Rest windows: filter from 7 days, espresso blend from 10, natural from 14 (within the range of the sources in NO-PAR.md; advice conflicts and the site says it is a guide).
- Farms, lots, prices and roast data are invented samples; labelled in the footer and roastery page.
- Works without JavaScript for browsing, buying and forms.

## Art direction
Coffee seen from above on a blue table. Real-looking ceramics and painted steel tins, one light from upper left. Type does the shouting.
