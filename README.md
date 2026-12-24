# BalBee: natural honey from the Garayazi forest

Website of **BalBee** ([balbee.az](https://balbee.az)): natural honey and bee products from Aghstafa, Azerbaijan. Azerbaijani, English and Russian.

- **Astro**, plain ready-made pages, no server and no database.
- Texts: `src/content/az.js`, `en.js`, `ru.js`. Prices, weights, article list and dates: `src/content/index.js`.
- Addresses, headers: `public/_redirects`, `public/_headers`.

```bash
npm install
npm run dev               # http://localhost:4395
npm run build
node tools/seo.mjs        # after a build: titles, links, languages, structured data
```

The earlier Next.js site, with its admin panel, is in the history up to commit `6da046c`.
