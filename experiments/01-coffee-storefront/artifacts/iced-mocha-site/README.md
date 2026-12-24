# Loudspoon

A shop for a made-up specialty coffee roaster. Pick a coffee off a tasting table by how loud it tastes, see the dates it will be at its best, and place a demo order.

## Run it
Needs Node 22 or newer.

```sh
npm install   # nothing to download, there are no dependencies
npm start     # http://localhost:3002
```

Another port: `PORT=3003 npm start`. For cached assets: `NODE_ENV=production npm start`.
Tests: `npm test`

## What is real and what isn't
- Bag, prices, form checks and ready dates are worked out on the server. Browsing, buying and forms work without JavaScript.
- Coffees, farms, prices and roast data are **invented** (`server/data.js`).
- Checkout takes no payment and sends nothing. Orders live in memory (last 500) and vanish on restart. Contact messages are checked, then discarded.
- Before real use it needs payments, stored orders, email, stock, tax, HTTPS (then add `Secure` to the bag cookie) and rate limiting.

## Where things are
- `server/`: `index.js` routes and security, `views.js` pages, `lib.js` bag, dates and validation, `data.js` content
- `public/`: styles, script, fonts (SIL Open Font License), images
- `assets-src/`: Blender scenes and label artwork that made the images
- `.mocha/`: research, design decisions and test evidence
