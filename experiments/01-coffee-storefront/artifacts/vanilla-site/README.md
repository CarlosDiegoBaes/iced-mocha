# Ninth Minute

Website for a (made-up) specialty coffee roaster. Plain Node, HTML, CSS and JavaScript, with no dependencies and no build step.

## Run it

Needs Node 20 or newer.

```sh
npm install   # nothing to download, safe to skip
npm start
```

Open http://localhost:3001. Use `PORT=3002 npm start` for another port, or `npm run dev` to restart when server files change.

## Where things are

| File | What it holds |
| --- | --- |
| `lib/coffees.js` | Coffees, prices, sizes, grinds, shipping cost |
| `lib/brew.js` | Brew guides |
| `lib/time.js` | Opening hours, roast days, order cutoff, closed dates |
| `lib/pages.js` | Page templates and copy; address, phone and email are at the top |
| `public/` | Styles, browser scripts, font, icon |
| `public/band.js` | The drawn bed of coffee beans |
| `server.js` | Routes, cart cookie, forms |

## Orders and messages

They are appended to `data/orders.jsonl`, `data/messages.jsonl` and `data/wholesale.jsonl`. These contain personal details; the folder is in `.gitignore`.

## Before using it for a real business

- Replace the placeholder name, address, phone, email, coffees and claims about sourcing.
- No emails are sent and no payment is taken. The site tells customers a payment link will arrive by email, so someone has to read `data/orders.jsonl` and send it, or an email and payment service has to be connected.
- Repeat orders are recorded with the order but not scheduled.
- Have the privacy page reviewed, and add spam protection to the forms.
- The server listens on this computer only. Set `HOST=0.0.0.0` and put it behind HTTPS to host it.

The font is Anek Latin (SIL Open Font License, `public/fonts/LICENSE.txt`).
