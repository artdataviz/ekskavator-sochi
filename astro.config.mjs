import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';

// The sitemap dates an article by its front matter: `updated`, else `published`.
const lastmod = (path) => {
  try {
    const text = readFileSync(`src/content/pages/${path.replace(/^\/|\/$/g, '')}.md`, 'utf8');
    return (text.match(/^updated: (\S+)$/m) ?? text.match(/^published: (\S+)$/m))?.[1];
  } catch {
    return undefined; // not an article
  }
};

// CI takes both values from the repo's Pages settings: the github.io address
// until the custom domain is set, then the domain. Local builds use the domain.
// The base ends in a slash, so `${import.meta.env.BASE_URL}file` works.
export default defineConfig({
  site: process.env.SITE || 'https://ekskavator-sochi.ru',
  base: `${(process.env.BASE_PATH || '').replace(/\/$/, '')}/`,
  trailingSlash: 'always',
  // The sheets-mcp policy is for Google's sign-in review only.
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/privacy/sheets-mcp/'),
      serialize: (item) => ({ ...item, lastmod: lastmod(new URL(item.url).pathname) }),
    }),
  ],
});
