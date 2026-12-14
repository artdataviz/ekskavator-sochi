# ekskavator-sochi.ru

Read `README.md` first: it says where data lives and what must stay out of this public repo.

## Prices: never type a number

Every price on the site comes from a variable. This holds for pages, components, data files, SEO texts, meta descriptions, structured data and tests.

- **Machines and R10 versions:** `machines.r15`, `r10Versions['R10 S']` from `src/data/prices.ts`.
- **Attachments and options:** `attachments.r15.hammer.price` from `src/data/prices.ts`.
- **Spare parts:** `part('LP0101010025').price` or `partsFor('R15')` from `src/data/parts.ts`.
- **Date of the prices:** `pricesAsOf` for machines and attachments, `partsAsOf` for parts.

Rules:

1. Show a sum with `rub(n)`. Write `` `Цена ${rub(machines.r15)} с НДС` ``, not `'Цена 1 239 000 ₽ с НДС'`.
2. Compute a difference with `gap(a, b)`. Write `` `стоит на ${gap(machines.r22, machines.r18)} меньше` ``. It stops the build when `a` is no longer above `b`.
3. Derive ranges and "от …" from the data: `Math.min(...)`, not a typed minimum.
4. A text that ranks prices ("самый недорогой", "следующая по цене") needs a line in `claims` in `src/data/models.ts`, so the build stops when a price change makes it false.
5. A new price goes into `src/data/prices.ts` first, then into the text as a variable. Thresholds such as a budget line go there too (`pickerBudget`).
6. Do not edit `src/data/parts.json` by hand. Run `npm run parts` to refresh it.
7. Before finishing, run `npm run build && npm test`. Then search the changed files for `₽` next to a digit: there should be none.
