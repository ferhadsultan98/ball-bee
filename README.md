# BalBee: natural honey from the Garayazi forest

Website of **BalBee** ([balbee.az](https://balbee.az)): natural honey and bee products from Aghstafa, Azerbaijan. Azerbaijani, English and Russian.

- **Astro** on Netlify: pages are written on request and kept by Netlify for five minutes.
- Products, blog and gallery come from Firebase, pictures from Cloudinary (`src/data/live.js`); they are edited in the panel at `/bee`. If the database does not answer, the site shows its own texts.
- Texts: `src/content/az.js`, `en.js`, `ru.js`. Prices, weights, article list and dates: `src/content/index.js`.
- Addresses, headers: `public/_redirects`, `public/_headers`.

```bash
npm install
npm run dev               # http://localhost:4395
npm run build
TRY=1 npx astro build && PORT=4398 node dist/server/entry.mjs   # the finished site on this computer
node tools/snap.mjs && node tools/seo.mjs                       # titles, links, languages, structured data
```

The earlier Next.js site is in the history up to commit `6da046c`.
