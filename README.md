# ekskavator-sochi.ru

Landing page for Rippa mini excavators in Sochi. Built with Astro, hosted on GitHub Pages.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type check, then build to dist/
npm test         # check dist/: pages, titles, local links
npm run parts         # refresh spare parts: price list + rippa.group
npm run parts:prices  # refresh their prices from the price list only
```

Every push builds and tests the site. A push to `main` also deploys it (`.github/workflows/deploy.yml`).

Specs and texts live in `src/data/models.ts`; terms, the warehouse city and the FAQ in `src/data/terms.ts`. R10 is sold in four versions: the home page shows the base R10, the model page all of them (`versions`). The home page uses the maker's transparent renders from rippa.com (`src/assets/cutouts`). Machine prices are the recommended retail prices for Sochi from the dealer price list (never commit its other columns); update `pricesAsOf` with them. rippa.group is the source for specs and attachments, except R32: its specs follow the R32-4 PRO brochure, its attachments the price list.

Every price is typed once. Machine and attachment prices live in `src/data/prices.ts`; texts take them through `rub()` and `gap()`, and the tests read the same file. To change a price, edit that file and `pricesAsOf`. The build stops when a new price makes a text false, e.g. "R22 is the cheapest model with a cab": rewrite the text it names. Spare parts live in `src/data/parts.json`; read them through `src/data/parts.ts` and never edit the JSON by hand. The spare parts sheet of the dealer price list is the source of their prices (its minimal retail price column). rippa.group/zapchasti/ adds the SKU, category, stock and the models a part fits, and prices the parts the sheet does not have; `priceFrom` says which source priced a part, `rippaPrice` keeps what rippa.group asks. `npm run parts` fetches both, `npm run parts:prices` only the sheet. Both need `PARTS_SHEET_CSV` in `.env`: the sheet's CSV export link, which stays out of the repo because the sheet also holds dealer prices. When a run reports a sheet row as "added" although rippa.group sells that part under another name, add the pair to `sameAs` in `scripts/fetch-parts.mjs`.

The office address, hours and delivery towns live in `src/data/terms.ts` (`office`, `delivery`) and show on `/kontakty/` and in the footer. The map there is a static OpenStreetMap image (`src/assets/office-map.png`), so keep its credit line.

`/privacy/sheets-mcp/` is the privacy policy of our internal Google Sheets tool, shown on its Google sign-in screen. Nothing links to it; it is noindex and out of the sitemap. Yandex Metrika counts visits: `metrikaId` in `src/data/terms.ts`, the loader and the cookie notice in `src/layouts/Base.astro`. Only a production build loads them. Webvisor is off. `/privacy/` names the counter, its cookies and the way to refuse them; change that text together with the counter's options. A test checks that every page loads the one counter and that the privacy page names it.

The factory tour (`src/components/FactoryTour.astro`) is an iframe of https://tour.ekskavator-sochi.ru/, repo `artdataviz/ekskavator-sochi-tour`. It loads on click; three buttons open its sections by scene name (`startscene`).

Articles and attachment pages are Markdown files in `src/content/pages`; the path is the address (`stati/gusenitsy.md` is `/stati/gusenitsy/`, `navesnoe.md` is the hub `/navesnoe/`). `src/pages/[...page].astro` renders them, `/stati/` lists the articles. The frontmatter is described in `src/content.config.ts`: `link` is the text other pages use for a link here, `related` entries without an anchor show under the text. A body links from the site root (`/r13/`); the route adds the base path. `::image 2::` and `::tour::` on a line of their own place a picture or the factory tour; without them the first picture stands by the heading and the rest go between the sections.

These texts write a price as a variable in double braces, in the body and in the front matter: `{{r15}}`, `{{att.r15.cab}}`, `{{part.LP0102110002}}`, `{{gap(r22, r18)}}`. `src/data/fill.ts` lists the variables and fills them at build time; an unknown one stops the build. Only sums quoted from outside (rent, fines, listings) are typed, and each stands in `quoted` in `test/dist.test.mjs`. Model pages link the attachment pages their `options` name (`src/data/attachments.ts`). The tests also hold the link rules: three inbound links per page, no «подробнее» anchors.

The frames on `/zavod-rippa/` come from the tour's panoramas: `node scripts/render-frames.mjs <tour folder>`. `src/data/tour.ts` lists the scene names of the live tour; a test checks every tour link against it.

Link to local pages and files through `import.meta.env.BASE_URL`, so they work on both the github.io address and the domain. This repo is public: keep lead data and internal prices out of it.
