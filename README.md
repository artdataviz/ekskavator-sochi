# ekskavator-sochi.ru

Landing page for Rippa mini excavators in Sochi. Built with Astro, hosted on GitHub Pages.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type check, then build to dist/
npm test         # check dist/: pages, titles, local links
```

Every push builds and tests the site. A push to `main` also deploys it (`.github/workflows/deploy.yml`).

Link to local pages and files through `import.meta.env.BASE_URL`, so they work on both the github.io address and the domain. This repo is public: keep lead data and internal prices out of it.
