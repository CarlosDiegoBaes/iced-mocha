# ORDER

**Original request:** "make me a website for a specialty coffee roaster"

## Run conditions
- Nobody can answer questions; design approval gate explicitly waived.
- Local only, port 3002. No publishing, no paid services, no accounts. External budget: $0.
- At most two improvement rounds. If fewer than three references verify, record the gap and continue.
- No sub-agent tool exists in this environment: every stage is done by one agent. **Independence not established** anywhere.

## Niche, audience, need
A small roaster selling direct, online. Two audiences:
1. Home brewers who own a grinder and know roughly what they like, but cannot decode a list of 6–10 similar bags.
2. Gift/new buyers put off by jargon.

Likely needs (assumptions to test in research): choose a coffee without knowing origin vocabulary; know how fresh it will be; get the right grind; know how to brew what arrives; buy without an account.

**Primary task:** pick one coffee that suits you, choose grind/size, and place an order.
**Journey:** home → compare / filter → coffee page → bag → checkout → confirmation → brew guide.

## In scope
Shop, coffee detail, bag, demo checkout (server validated, no payment), subscription option, brew guides, about/sourcing, delivery & freshness info, contact form, 404/empty/error states.

## Out of scope
Real payment, accounts, CMS, email delivery, tax engines, real inventory.

## Assumptions
- No brand supplied, so the roaster is **fictional**, and all prices, lots, farms and dates are sample data, labelled as such on the site.
- English, one currency, one shipping country.
- No invented reviews, awards, customers or stats.

## Success conditions
Primary journey completes by keyboard and touch; every form is validated on the server; BAR.md is met; identity is not the category default.
