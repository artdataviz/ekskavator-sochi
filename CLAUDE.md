# ekskavator-sochi.ru

Read `README.md` first: it says where data lives and what must stay out of this public repo.

## Prices: never type a number

Every price on the site comes from a variable. This holds for pages, components, data files, SEO texts, meta descriptions, structured data and tests.

- **Machines and R10 versions:** `machines.r15`, `r10Versions['R10 S']` from `src/data/prices.ts`.
- **Attachments and options:** `attachments.r15.hammer.price` from `src/data/prices.ts`.
- **Spare parts:** `part('LP0101010025').price` or `partsFor('R15')` from `src/data/parts.ts`. `part()` takes an article number, a rippa.group page name or an exact name.
- **Date of the prices:** `pricesAsOf` for machines and attachments, `partsAsOf` for parts.

In Markdown pages (`src/content/pages`) write the variable in double braces, in the body and in the front matter. `src/data/fill.ts` lists them all:

- `{{r15}}`, `{{r10kbt}}`: a machine or an R10 version. `{{att.r15.cab}}`: an attachment. `{{part.LP0102110002}}`: a spare part by article number.
- `{{r15 + att.r15.cab}}`, `{{gap(r22, r18)}}`: sums and differences. `{{lowest.hammer}}`, `{{cheapest('Фильтры')}}`: "от …" and ranges.
- `{{num(r10)}}`: the number without "₽". `{{pricesAsOf}}`, `{{partsAsOf}}`: the dates of the prices.

A sum quoted from outside (rent, a fine, a listing) is the only kind a text types; add it to `quoted` in `test/dist.test.mjs`.

Rules:

1. Show a sum with `rub(n)`. Write `` `Цена ${rub(machines.r15)} с НДС` ``, not `'Цена 1 239 000 ₽ с НДС'`.
2. Compute a difference with `gap(a, b)`. Write `` `стоит на ${gap(machines.r22, machines.r18)} меньше` ``. It stops the build when `a` is no longer above `b`.
3. Derive ranges and "от …" from the data: `Math.min(...)`, not a typed minimum.
4. A text that ranks prices ("самый недорогой", "следующая по цене") needs a line in `claims` in `src/data/models.ts`, so the build stops when a price change makes it false.
5. A new price goes into `src/data/prices.ts` first, then into the text as a variable. Thresholds such as a budget line go there too (`pickerBudget`).
6. Do not edit `src/data/parts.json` by hand. The dealer price list is the source of part prices: `npm run parts:prices` copies them in, `npm run parts` also refreshes the catalogue from rippa.group. Never write the price list's link or its dealer prices into the repo.
7. Before finishing, run `npm run build && npm test`. A test fails when a file in `src/` other than `prices.ts` holds a digit next to `₽` or `руб`.
