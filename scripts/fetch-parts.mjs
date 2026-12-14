// Builds src/data/parts.json, the site's one source for spare part prices.
//
// Two sources go in:
// - the dealer price list (a Google sheet) gives the price: its minimal retail price column;
// - rippa.group/zapchasti/ gives the rest: SKU, category, stock, the models a part fits, and
//   a price for the parts the price list does not have.
//
// `npm run parts`         fetches both. rippa.group can take several seconds a page: a few minutes.
// `npm run parts:prices`  fetches the price list only and re-prices the parts already in the file.
//
// PARTS_SHEET_CSV in .env (which git ignores) is the CSV export link of the spare parts sheet.
// The link stays out of this public repo: the sheet also holds dealer prices.
import { readFileSync, writeFileSync } from 'node:fs';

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

// Latin and Cyrillic look-alikes are mixed in both sources: "P10S" and "Р10С" are one name.
const key = (name) => name.toLowerCase().replace(/[prsckt]/g, (c) => 'рrсскт'['prsckt'.indexOf(c)]).replace(/r/g, 'р').replace(/ё/g, 'е').replace(/[^0-9a-zа-я]+/g, ' ').trim();

const csvRows = (csv) =>
  csv.split(/\r?\n/).map((line) => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).replace(/""/g, '"').trim()));

/** The price list: one entry per part, with the models whose sections list it. */
async function priceList() {
  if (!process.env.PARTS_SHEET_CSV) throw new Error('Set PARTS_SHEET_CSV in .env to the CSV export link of the spare parts sheet.');
  const url = new URL(process.env.PARTS_SHEET_CSV);
  // Name, SKU, minimal retail price. The dealer price column is never downloaded.
  url.searchParams.set('range', 'A1:C2000');
  const res = await fetch(url);
  if (!res.ok || !res.headers.get('content-type')?.includes('csv')) throw new Error(`The price list did not open: ${res.status}`);
  const rows = new Map();
  let model = null;
  for (const [name, sku, price] of csvRows(await res.text())) {
    if (sku === 'Артикул') {
      // A section per model ("Р10/Р10S/P10ST", "Р13"), then the full list, which names no model.
      const digits = name.match(/^[РRP](\d+)/)?.[1];
      model = digits ? `R${digits}` : null;
      continue;
    }
    const n = Math.round(Number((price ?? '').replace(/\s/g, '').replace(',', '.')));
    if (!name || !(n > 0)) continue;
    const id = sku || key(name);
    const row = rows.get(id) ?? { name, sku: sku || null, price: n, fits: new Set() };
    if (row.price !== n) throw new Error(`The price list gives two prices for ${name} ${sku}: ${row.price} and ${n}.`);
    if (model) row.fits.add(model);
    rows.set(id, row);
  }
  if (rows.size < 50) throw new Error(`Only ${rows.size} parts in the price list: the sheet has changed.`);
  return [...rows.values()];
}

// Price list rows with no SKU that rippa.group sells under another name, by its page name.
// Add a line when a run reports a part as "added" and it is one the catalogue already has.
const sameAs = {
  'Генератор Р10С': 'generator-r10-192f',
  'Стартер Р10С': 'starter-r10-192f',
  'Гидронасос Р10С': 'gidronasos-r10s-192f',
  'Джойстики Р10': 'dzhoistiki-komplekt-r10',
  'Насос parker kubota Р10 Z482': 'nasos-kubota-kubota-r10-z482',
  'Двигатель Kubota Р10 Z482': 'dvigatel-kubota-kubota-r10-z482',
  'Роторный двигатель Р10/Р13/Р15': 'povorotnyi-dvigatel-r10-r13-r15',
  'Гидронасос Р18': 'gidronasos-r18-art-lp0101020002',
  'Глушитель Р18/Р22': 'glushitel-r18-r22-art-lp0114010161',
  'Фильтр воздушный Р13/Р18': 'filtr-vozdushnyi-r10kbt-r13-r15-r18',
  // The price list calls the 5 100 filter "Р15" and the 2 300 one "Р15/Р18"; rippa.group names them the other way.
  'Возвратный гидравлический фильтр Р15': 'vozvratnyi-gidravlicheskii-filtr-r15-r18',
  'Возвратный гидравлический фильтр Р15/Р18': 'gidravlicheskii-filtr-r15-r18-r22',
};

/** Puts price list prices on the catalogue parts and adds the parts only the price list has. */
function price(catalogue, list) {
  const bySku = Map.groupBy(catalogue, (p) => p.sku);
  const byName = new Map(catalogue.map((p) => [key(p.name), [p]]));
  const parts = catalogue.map((p) => ({ ...p, priceFrom: 'rippa.group', rippaPrice: p.price }));
  const at = new Map(catalogue.map((p, i) => [p, i]));
  const bySlug = new Map(catalogue.map((p) => [p.slug, [p]]));
  for (const [name, slug] of Object.entries(sameAs)) if (!bySlug.has(slug)) throw new Error(`sameAs: rippa.group has no page "${slug}" for ${name}.`);
  const changed = [];
  const added = [];
  for (const row of list) {
    const found = (row.sku && bySku.get(row.sku)) || bySlug.get(sameAs[row.name]) || byName.get(key(row.name));
    if (!found) {
      added.push(row);
      parts.push({ sku: row.sku, name: row.name, slug: null, category: null, price: row.price, inStock: null, fits: [...row.fits].sort(), priceFrom: 'price list', rippaPrice: null });
      continue;
    }
    for (const p of found) {
      if (p.price !== row.price) changed.push(`${p.name}: ${p.price} on rippa.group, ${row.price} in the price list`);
      Object.assign(parts[at.get(p)], { price: row.price, priceFrom: 'price list' });
    }
  }
  console.log(`Price list: ${list.length} parts. ${list.length - added.length} priced catalogue parts, ${added.length} are not on rippa.group and were added.`);
  console.log(`${parts.filter((p) => p.priceFrom === 'rippa.group').length} parts are not in the price list and keep the rippa.group price.`);
  for (const line of changed) console.log(`  price list wins: ${line}`);
  for (const row of added) console.log(`  added: ${row.name} ${row.sku ?? ''} ${row.price}`);
  return parts.sort((a, b) => (a.slug ?? `~${a.name}`).localeCompare(b.slug ?? `~${b.name}`));
}

function write(catalogue, list, fetched) {
  const priced = price(catalogue, list);
  const today = new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' });
  writeFileSync(out, `${JSON.stringify({ source: `${site}/zapchasti/`, asOf: today, catalogueAsOf: fetched ?? today, parts: priced }, null, 2)}\n`);
  console.log(`${priced.length} parts written, prices as of ${today}`);
}

if (process.argv.includes('--prices')) {
  const old = JSON.parse(readFileSync(out, 'utf8'));
  const list = await priceList();
  write(old.parts.filter((p) => p.slug).map(({ priceFrom, rippaPrice, ...p }) => ({ ...p, price: rippaPrice })), list, old.catalogueAsOf);
  process.exit();
}

// The price list first: without it there is nothing to write, and the site takes minutes.
const list = await priceList();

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

write(parts, list);
