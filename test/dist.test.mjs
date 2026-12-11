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

// R10 stands on the site as the base version; its page lists the others.
const versions = { 'R10': 629000, 'R10 S': 669000, 'R10 ST': 729000, 'R10 KBT ST': 934000 };
const prices = { r10: 629000, r13: 1299000, r15: 1239000, r18: 1809000, r22: 2379000, r32: 2889000 };

for (const [slug, price] of Object.entries(prices)) {
  test(`/${slug}/ shows its price and repeats it in the structured data`, () => {
    const html = readFileSync(join('dist', slug, 'index.html'), 'utf8');
    const shown = `${new Intl.NumberFormat('ru-RU').format(price)} ₽`.replace(/\s/g, ' ');
    assert.ok(html.replace(/\s/g, ' ').includes(shown));
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const { offers } = data.find((d) => d['@type'] === 'Product');
    assert.equal((offers.offers?.find((o) => o.name === 'R10') ?? offers).price, price);
  });
}

// 700 000 is the budget line of the model picker.
test('every large sum on the site is a current price or the gap between two', () => {
  const all = [...Object.values(prices), ...Object.values(versions)];
  const known = new Set([...all, ...all.flatMap((a) => all.map((b) => Math.abs(a - b))), 700000]);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8').replace(/&nbsp;|\s/g, ' ');
    for (const [, sum] of html.matchAll(/(\d[\d ]*\d) ₽/g)) {
      const n = Number(sum.replace(/ /g, ''));
      if (n > 500000) assert.ok(known.has(n), `${page}: ${sum} ₽`);
    }
  }
});

test('the R10 page lists every version with its price', () => {
  const html = readFileSync('dist/r10/index.html', 'utf8').replace(/&nbsp;|\s/g, ' ');
  const table = html.match(/id="versii"[\s\S]*?<\/table>/)[0];
  for (const [name, price] of Object.entries(versions)) {
    const shown = new Intl.NumberFormat('ru-RU').format(price).replace(/\s/g, ' ');
    assert.match(table, new RegExp(`<tr[^>]*> ?<th[^>]*>${name}</th>(?:(?!</tr>).)*${shown} ₽`), name);
  }
  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const { offers } = data.find((d) => d['@type'] === 'Product');
  assert.deepEqual([offers['@type'], offers.lowPrice, offers.highPrice, offers.offerCount], ['AggregateOffer', 629000, 934000, 4]);
});

test('the home page shows the base R10 and no other version', () => {
  const html = readFileSync('dist/index.html', 'utf8').replace(/&nbsp;|\s/g, ' ');
  assert.match(html, /class="decal"[^>]*>R10</);
  assert.match(html, /от 750 кг/);
  assert.match(html, /629 000 ₽/);
  assert.doesNotMatch(html, /669 000|729 000|934 000|R10 ST?\b|KBT/);
});

test('the first screen says what the machines do and gives four facts', () => {
  const hero = readFileSync('dist/index.html', 'utf8').match(/<section class="hero"[\s\S]*?<\/section>/)[0].replace(/&nbsp;|\s/g, ' ');
  assert.match(hero, /Роют траншеи[^<]*гидробур[^<]*сваи/);
  assert.deepEqual([...hero.matchAll(/<dt[^>]*>(.*?)<\/dt> ?<dd[^>]*>(.*?)<\/dd>/g)].map(([, dt, dd]) => `${dt}: ${dd}`), [
    'Цена с НДС: от 629 000 ₽', 'Ширина машины: от 75 см', 'Глубина копания: до 2,83 м', 'Гарантия: 3 года',
  ]);
});

test('we are named the official dealer in Greater Sochi and Abkhazia', () => {
  const dealer = /Официальный дилер Rippa в Большом Сочи и Абхазии/;
  assert.match(readFileSync('dist/index.html', 'utf8').match(/<section class="hero"[\s\S]*?<\/section>/)[0], dealer);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.match(html.match(/<footer[\s\S]*<\/footer>/)[0], dealer, page);
    assert.doesNotMatch(html, /Дистрибьютор/, page);
  }
});

test('the home page uses transparent cut-outs', async () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const images = [...html.matchAll(/<img[^>]*src="([^"]*)"/g)].map((m) => m[1]).filter((src) => !src.includes('tour-poster'));
  assert.equal(images.length, 1 + Object.keys(prices).length);
  for (const src of images) {
    const { hasAlpha } = await sharp(join('dist', src.slice(base.length))).metadata();
    const { dominant, isOpaque } = await sharp(join('dist', src.slice(base.length))).stats();
    assert.ok(hasAlpha && !isOpaque, `${src} ${JSON.stringify(dominant)}`);
  }
  assert.match(html, /омплектация может отличаться/);
});

test('every card has a button to its model', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const cards = [...html.matchAll(/<a class="card" href="([^"]*)"[\s\S]*?<\/a>/g)];
  assert.deepEqual(cards.map(([, href]) => href.split('/').at(-2)), Object.keys(prices));
  for (const [card] of cards) assert.match(card, /<span class="btn"[^>]*>Подробнее о модели<\/span>/);
  assert.match(html, /<h2[^>]*>Модели и цены<\/h2>/);
});

test('Abkhazia is named, and its terms are left to a call', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  assert.match(home, /<title>[^<]*Абхазии/);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.match(html, /<header[\s\S]*Абхазии[\s\S]*<\/header>/, page);
    assert.match(html, /<footer[\s\S]*Абхази[\s\S]*<\/footer>/, page);
  }
  for (const page of ['index.html', ...Object.keys(prices).map((s) => `${s}/index.html`)]) {
    assert.match(readFileSync(join('dist', page), 'utf8'), /для Абхазии согласуем по телефону/, page);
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

test('R32 has its cab included; R32 and R10 are in stock with no city named', () => {
  const html = readFileSync('dist/r32/index.html', 'utf8');
  assert.match(html, /<th[^>]*>Кабина<\/th><td[^>]*>в комплекте/);
  assert.match(html, /class="stock"[^>]*>В наличии</);
  assert.match(readFileSync('dist/r10/index.html', 'utf8'), /class="stock"[^>]*>В наличии</);
  for (const slug of ['r10', 'r32']) assert.doesNotMatch(readFileSync(join('dist', slug, 'index.html'), 'utf8'), /Краснодар|версии уточн|версию уточн/, slug);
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

// Yandex takes only 16, 32 or 120 px icons (or SVG) and may pick any rel="icon" it finds.
test('the favicon is the Rippa mark on opaque white, in the sizes Yandex accepts', async () => {
  for (const [file, size] of [['favicon-120.png', 120], ['apple-touch-icon.png', 180]]) {
    const { data, info } = await sharp(join('dist', file)).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [size, size, 3], `${file}: no alpha`);
    assert.deepEqual([...data.subarray(0, 3)], [255, 255, 255], `${file}: white corner`);
    const dark = Array.from({ length: size * size }, (_, i) => data[i * 3]).filter((r) => r < 80).length;
    assert.ok(dark / (size * size) > 0.2, `${file}: the mark is missing`);
  }
  const ico = readFileSync('dist/favicon.ico');
  assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2)], [0, 1], 'favicon.ico is an ICO');
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16] || 256);
  assert.deepEqual(sizes.sort((a, b) => a - b), [16, 32]);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    const icons = [...html.matchAll(/<link rel="icon"([^>]*)>/g)].map(([, attrs]) => attrs.match(/href="[^"]*\/([^"/]+)"/)[1]);
    assert.deepEqual(icons, ['favicon.ico', 'favicon-120.png'], page);
    assert.match(html, /<link rel="apple-touch-icon" href="[^"]*apple-touch-icon\.png"/, page);
  }
  for (const gone of ['favicon.svg', 'favicon.png']) assert.ok(!existsSync(join('dist', gone)), gone);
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
  const tour = html.match(/id="tur"[\s\S]*?<\/section>/)[0];
  assert.match(tour, /Виртуальный тур/);
  assert.match(tour, /Цзинин[\s\S]*Шаньдун/);
  assert.deepEqual([...tour.matchAll(/<a[^>]*data-scene[^>]*href="([^"]*)"[^>]*>([^<]*)</g)].map(([, href, text]) => [text.trim(), href.replaceAll('&amp;', '&').split('startscene=')[1]]), [
    ['Модели', 'r10'], ['Выставочный зал', 'showroom3'], ['Производство', 'history'],
  ]);
});

// Yandex Webmaster takes the region from a page with the address.
test('the contacts page gives the office address, hours and a map link', () => {
  const html = readFileSync('dist/kontakty/index.html', 'utf8').replace(/&nbsp;|\s/g, ' ');
  const main = html.match(/<main[\s\S]*<\/main>/)[0];
  assert.match(main, /г\. Сочи, ул\. Навагинская, 9Д/);
  assert.match(main, /ТЦ «Атриум», 3-й этаж, офис 314/);
  assert.match(main, /Пн–пт, 10:00–20:00/);
  assert.match(main, /по договорённости/);
  assert.match(main, /href="https:\/\/yandex\.ru\/maps\/\?pt=39\.723864,43\.588103[^"]*"[^>]*>Открыть в Яндекс Картах/);
  assert.match(main, /openstreetmap\.org\/copyright/);
  assert.doesNotMatch(html, /коворкинг/i);
  const [org] = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.deepEqual([org['@type'], org.telephone, org.address.addressLocality], ['LocalBusiness', '+79180028650', 'Сочи']);
  assert.match(org.address.streetAddress, /Навагинская, 9Д.*офис 314/);
});

test('every page names the office address in the footer and links to the contacts', () => {
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.match(html.match(/<footer[\s\S]*<\/footer>/)[0], /г\. Сочи, ул\. Навагинская, 9Д, ТЦ «Атриум», 3-й этаж, офис 314[\s\S]*kontakty\//, page);
    assert.match(html.match(/<header[\s\S]*<\/header>/)[0], /kontakty\/"[^>]*>Контакты</, page);
  }
});

// The privacy page promises no counters and no cookies. Rewrite it in the same change that adds one.
test('the privacy page changes together with the first analytics counter', () => {
  const counter = /mc\.yandex\.(?:ru|com)|metrika|googletagmanager|google-analytics|gtag\(/i;
  const withCounter = pages.filter((page) => counter.test(readFileSync(join('dist', page), 'utf8')));
  const privacy = readFileSync('dist/privacy/index.html', 'utf8');
  if (withCounter.length === 0) return assert.match(privacy, /нет форм, счётчиков аналитики/);
  assert.doesNotMatch(privacy, /нет[^.]*(?:счётчиков аналитики|cookie)/, `${withCounter[0]} loads a counter: name it and its cookies on the privacy page`);
  assert.match(privacy, /Метрик|Google Analytics/, 'the privacy page names the counter');
});

test('the sheets-mcp policy is for Google only: noindex and out of the sitemap', () => {
  const html = readFileSync('dist/privacy/sheets-mcp/index.html', 'utf8');
  assert.match(html, /<meta name="robots" content="noindex"/);
  assert.match(html, /Google Таблицы и только те файлы Google Диска/);
  assert.doesNotMatch(readFileSync('dist/sitemap-0.xml', 'utf8'), /sheets-mcp/);
  for (const page of pages.filter((p) => !p.includes('sheets-mcp'))) {
    assert.doesNotMatch(readFileSync(join('dist', page), 'utf8'), /sheets-mcp/, page);
  }
});
