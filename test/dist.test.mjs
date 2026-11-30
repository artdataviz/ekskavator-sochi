// Checks the built site, so run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';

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

const prices = { r10: 629000, r13: 1299000, r15: 1239000, r18: 1809000, r22: 2379000, r32: 2889000 };

for (const [slug, price] of Object.entries(prices)) {
  test(`/${slug}/ shows its price and repeats it in the structured data`, () => {
    const html = readFileSync(join('dist', slug, 'index.html'), 'utf8');
    const shown = `${new Intl.NumberFormat('ru-RU').format(price)} ₽`.replace(/\s/g, ' ');
    assert.ok(html.replace(/\s/g, ' ').includes(shown));
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    assert.equal(data.find((d) => d['@type'] === 'Product').offers.price, price);
  });
}

// 700 000 is the budget line of the model picker.
test('every large sum on the site is a current price or the gap between two', () => {
  const all = Object.values(prices);
  const known = new Set([...all, ...all.flatMap((a) => all.map((b) => Math.abs(a - b))), 700000]);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8').replace(/&nbsp;|\s/g, ' ');
    for (const [, sum] of html.matchAll(/(\d[\d ]*\d) ₽/g)) {
      const n = Number(sum.replace(/ /g, ''));
      if (n > 500000) assert.ok(known.has(n), `${page}: ${sum} ₽`);
    }
  }
});

test('no text still counts five models', () => {
  for (const page of pages) {
    assert.doesNotMatch(readFileSync(join('dist', page), 'utf8'), /(?<!остальные )пят[ьи]\s+(?:мини|модел)|из пяти|все пять|остальные четыре/i, page);
  }
});

test('R32 takes over the claims R18 and R22 made', () => {
  const read = (slug) => readFileSync(join('dist', slug, 'index.html'), 'utf8').split('Другие модели')[0];
  assert.doesNotMatch(read('r18'), /глубже (?:всех|остальных)(?! моделей уже полутора метров)/i);
  assert.doesNotMatch(read('r22'), /самая тяжёлая|тоже первый/i);
  assert.match(read('r32'), /самая тяжёлая и мощная/i);
});

test('R32 has its cab included and is not promised in Krasnodar', () => {
  const html = readFileSync('dist/r32/index.html', 'utf8');
  assert.match(html, /<th[^>]*>Кабина<\/th><td[^>]*>в комплекте/);
  assert.match(html, /class="stock"[^>]*>В наличии на складе в России</);
  assert.doesNotMatch(html.match(/class="buy"[\s\S]*?<\/p>/)[0], /Краснодар/);
});

// Only retail prices may reach this public repo and site.
test('the machines are not promised in Sochi, and the phone is the only contact', () => {
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.doesNotMatch(html, /mailto:|wa\.me|t\.me/, page);
    assert.doesNotMatch(html, /(?:налич|склад)[^.<]{0,20}в Сочи/i, page);
    for (const [, tel] of html.matchAll(/tel:([^"]*)"/g)) assert.equal(tel, '+79180028650', page);
    for (const [shown] of html.matchAll(/\+7[\s\u00a0(]\d[\d\s\u00a0()-]*\d/g)) assert.equal(shown.replace(/\s/g, ' '), '+7 918 002-86-50', page);
    assert.match(html, /<header[\s\S]*href="tel:\+79180028650"[\s\S]*<\/header>/, `${page}: header`);
    assert.match(html, /<footer[\s\S]*href="tel:\+79180028650"[\s\S]*<\/footer>/, `${page}: footer`);
  }
  for (const slug of Object.keys(prices)) {
    assert.match(readFileSync(join('dist', slug, 'index.html'), 'utf8'), /<main[\s\S]*class="btn"[^>]*href="tel:|<main[\s\S]*href="tel:[^>]*class="btn"/, slug);
  }
});

test('the favicon is the Rippa mark on opaque white', async () => {
  for (const [file, size] of [['favicon.png', 512], ['apple-touch-icon.png', 180]]) {
    const { data, info } = await sharp(join('dist', file)).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [size, size, 3], `${file}: no alpha`);
    assert.deepEqual([...data.subarray(0, 3)], [255, 255, 255], `${file}: white corner`);
    const dark = Array.from({ length: size * size }, (_, i) => data[i * 3]).filter((r) => r < 80).length;
    assert.ok(dark / (size * size) > 0.2, `${file}: the mark is missing`);
  }
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.match(html, /<link rel="icon" href="[^"]*favicon\.png"/, page);
    assert.match(html, /<link rel="apple-touch-icon" href="[^"]*apple-touch-icon\.png"/, page);
  }
  assert.ok(!existsSync('dist/favicon.svg'));
});

test('titles and descriptions are unique', () => {
  for (const re of [/<title>(.*?)<\/title>/, /<meta name="description" content="(.*?)"/]) {
    const all = pages.map((p) => readFileSync(join('dist', p), 'utf8').match(re)?.[1]).filter(Boolean);
    assert.equal(new Set(all).size, all.length);
  }
});

test('the scale drawing names the bucket width of every model', () => {
  const html = readFileSync('dist/index.html', 'utf8').replace(/\s|&nbsp;/g, ' ');
  assert.deepEqual([...html.matchAll(/ковш (\d+) см<\/span>/g)].map((m) => m[1]), ['30', '40', '40', '40', '45', '40']);
});

test('the scale drawing is as deep as the deepest model', () => {
  assert.match(readFileSync('dist/index.html', 'utf8'), /class="scale"[^>]*style="--n:6;--deep:2\.83"/);
});

test('the factory tour stands right before the questions and loads only on click', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const ids = [...html.matchAll(/<section[^>]* id="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['modeli', 'razmery', 'usloviya', 'tur', 'voprosy']);
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /href="https:\/\/tour\.ekskavator-sochi\.ru\/\?lang=ru"/);
});
