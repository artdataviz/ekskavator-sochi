import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// CI takes both values from the repo's Pages settings: the github.io address
// until the custom domain is set, then the domain. Local builds use the domain.
// The base ends in a slash, so `${import.meta.env.BASE_URL}file` works.
export default defineConfig({
  site: process.env.SITE || 'https://ekskavator-sochi.ru',
  base: `${(process.env.BASE_PATH || '').replace(/\/$/, '')}/`,
  trailingSlash: 'always',
  // The sheets-mcp policy is for Google's sign-in review only.
  integrations: [sitemap({ filter: (page) => !page.includes('/privacy/sheets-mcp/') })],
});
