// Checks the built site, so run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));

test('the home page and the 404 page are built', () => {
  assert.ok(pages.includes('index.html'));
  assert.ok(pages.includes('404.html'));
});

for (const page of pages) {
  const html = readFileSync(join('dist', page), 'utf8');

  test(`${page} is in Russian, with a title and one h1`, () => {
    assert.match(html, /<html lang="ru"/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
  });

  test(`${page} has no broken local links`, () => {
    const srcset = [...html.matchAll(/srcset="([^"]*)"/g)].flatMap(([, set]) => set.split(',').map((x) => x.trim().split(' ')[0]));
    const links = [...html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"#?]*)/g)].map((m) => m[1]);
    for (const url of [...links, ...srcset]) {
      assert.ok(`${url}/`.startsWith(base), `${url} is outside ${base}`);
      const file = join('dist', url.slice(base.length));
      const target = existsSync(file) && statSync(file).isDirectory() ? join(file, 'index.html') : file;
      assert.ok(existsSync(target), `${url} does not exist`);
    }
  });
}

const prices = { r10: 609000, r13: 1279000, r15: 1219000, r18: 1769000, r22: 2339000 };

for (const [slug, price] of Object.entries(prices)) {
  test(`/${slug}/ shows its price and repeats it in the structured data`, () => {
    const html = readFileSync(join('dist', slug, 'index.html'), 'utf8');
    const shown = `${new Intl.NumberFormat('ru-RU').format(price)} ₽`.replace(/\s/g, ' ');
    assert.ok(html.replace(/\s/g, ' ').includes(shown));
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    assert.equal(data.find((d) => d['@type'] === 'Product').offers.price, price);
  });
}

// Contacts come in the next iteration, and the machines are not in Sochi yet.
test('no page shows contacts or stock in Sochi', () => {
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.doesNotMatch(html, /tel:|mailto:|wa\.me|t\.me|\+7[\s(]?\d/, page);
    assert.doesNotMatch(html, /(?:налич|склад)[^.<]{0,20}в Сочи/i, page);
  }
});

test('titles and descriptions are unique', () => {
  for (const re of [/<title>(.*?)<\/title>/, /<meta name="description" content="(.*?)"/]) {
    const all = pages.map((p) => readFileSync(join('dist', p), 'utf8').match(re)?.[1]).filter(Boolean);
    assert.equal(new Set(all).size, all.length);
  }
});

test('the scale drawing names the bucket width of every model', () => {
  const html = readFileSync('dist/index.html', 'utf8').replace(/\s|&nbsp;/g, ' ');
  assert.deepEqual([...html.matchAll(/ковш (\d+) см<\/span>/g)].map((m) => m[1]), ['30', '40', '40', '40', '45']);
});

test('the factory tour stands right before the questions and loads only on click', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const ids = [...html.matchAll(/<section[^>]* id="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['modeli', 'razmery', 'usloviya', 'tur', 'voprosy']);
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /href="https:\/\/tour\.ekskavator-sochi\.ru\/\?lang=ru"/);
});
