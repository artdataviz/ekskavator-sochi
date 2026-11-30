# ekskavator-sochi.ru

Landing page for Rippa mini excavators in Sochi. Built with Astro, hosted on GitHub Pages.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type check, then build to dist/
npm test         # check dist/: pages, titles, local links
```

Every push builds and tests the site. A push to `main` also deploys it (`.github/workflows/deploy.yml`).

Prices, specs and texts live in `src/data/models.ts`; terms, the warehouse city and the FAQ in `src/data/terms.ts`. rippa.group is the source of truth: update `pricesAsOf` when you copy new prices. The tests hold the prices too.

The factory tour (`src/components/FactoryTour.astro`) is an iframe of https://tour.ekskavator-sochi.ru/, repo `artdataviz/ekskavator-sochi-tour`. It loads on click.

Link to local pages and files through `import.meta.env.BASE_URL`, so they work on both the github.io address and the domain. This repo is public: keep lead data and internal prices out of it.
