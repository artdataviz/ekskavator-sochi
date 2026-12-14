// Pulls every spare part from rippa.group/zapchasti/ into src/data/parts.json.
// Run `npm run parts`, then review the diff: the file is the site's source for part prices.
// The site can take several seconds a page, so a run lasts a few minutes.
import { writeFileSync } from 'node:fs';

const site = 'https://rippa.group';
const out = new URL('../src/data/parts.json', import.meta.url);
const headers = { 'User-Agent': 'Mozilla/5.0 (compatible; parts-fetch)' };

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw new Error(`${url}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").trim();

function parse(html, url) {
  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const product = data.find((d) => d['@type'] === 'Product');
  if (!product) throw new Error(`${url}: no product data`);
  const { price, availability } = product.offers ?? {};
  if (!product.sku || !Number.isFinite(price) || price <= 0) throw new Error(`${url}: no SKU or price`);
  const category = html.match(/href="\/zapchasti\/\?type=[^"]*">([^<]*)</)?.[1];
  const fitsList = html.match(/Подходит для:<\/p><ul[^>]*>(.*?)<\/ul>/s)?.[1] ?? '';
  // "Р15 (R15)" -> "R15": the Latin name is what the site's own data uses.
  const fits = [...fitsList.matchAll(/<a[^>]*>(.*?)<\/a>/gs)].map(([, a]) => text(a).match(/\(([^)]+)\)/)?.[1] ?? text(a));
  return {
    sku: product.sku,
    name: product.name,
    slug: url.split('/').at(-2),
    category: category ? text(category) : null,
    price,
    inStock: availability === 'https://schema.org/InStock',
    fits,
  };
}

const sitemap = await get(`${site}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<loc>([^<]*\/zapchasti\/[^/<]+\/)<\/loc>/g)].map((m) => m[1]).sort();
if (urls.length < 50) throw new Error(`Only ${urls.length} part pages in the sitemap: the site has changed.`);

const parts = [];
const queue = [...urls];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let url; (url = queue.shift()); ) {
      parts.push(parse(await get(url), url));
      if (parts.length % 25 === 0) console.log(`${parts.length} of ${urls.length}`);
    }
  }),
);
parts.sort((a, b) => a.slug.localeCompare(b.slug));

const twice = parts.map((p) => p.sku).filter((sku, i, all) => all.indexOf(sku) !== i);
if (twice.length) console.warn(`SKU on more than one page: ${[...new Set(twice)].join(', ')}`);

const date = new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' });
writeFileSync(out, `${JSON.stringify({ source: `${site}/zapchasti/`, asOf: date, parts }, null, 2)}\n`);
console.log(`${parts.length} parts, ${parts.filter((p) => p.inStock).length} in stock, as of ${date}`);
