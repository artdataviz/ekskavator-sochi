// Checks the built site, so run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { attachments, machines as prices, pickerBudget, pricesValidUntil, r10Versions as versions } from '../src/data/prices.ts';
import { fill } from '../src/data/fill.ts';
import { metrikaId } from '../src/data/terms.ts';

const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));

test('the home page and the 404 page are built', () => {
  assert.ok(pages.includes('index.html'));
  assert.ok(pages.includes('404.html'));
});

test('the date the prices hold until is an ISO date', () => {
  assert.match(pricesValidUntil, /^\d{4}-\d{2}-\d{2}$/);
  // Rejects dates such as 2027-02-31, which match the pattern but do not exist.
  assert.equal(new Date(pricesValidUntil).toISOString().slice(0, 10), pricesValidUntil);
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

// Articles and attachment pages: one Markdown file each, the path is the address.
const articles = readdirSync('src/content/pages', { recursive: true })
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const text = readFileSync(join('src/content/pages', f), 'utf8');
    // The front matter writes prices as variables; the pages show them filled.
    const field = (name) => fill(JSON.parse(text.match(new RegExp(`^${name}: (".*")$`, 'm'))[1])).replace(/\u00a0/g, ' ');
    return { id: f.replace(/\.md$/, ''), title: field('title'), description: field('description'), h1: field('h1'), kind: text.match(/^kind: (\w+)$/m)[1] };
  });
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;|\s+/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));

// Sums an article quotes from outside: no price file holds them, so the text types them.
const quoted = {
  // Listing prices of the R319: the representative's blog of 05.11.2026 and Drom on 11.12.2026.
  'rippa-r319': [585000, 849000, 830000],
  // Rent in four price lists of 11.12.2026 and one Sochi listing; 20-30 and 80 hours at those rates.
  'arenda-ili-pokupka': [1500, 1950, 2000, 2440, 2500, 11200, 17100, 60000, 160000],
  // Fines under articles 19.22 and 12.7 of the КоАП.
  'prava-na-mini-ekskavator': [2000, 3500, 10000, 15000],
};
const partPrices = JSON.parse(readFileSync('src/data/parts.json', 'utf8')).parts.map((p) => p.price);
const cabs = Object.entries(attachments).flatMap(([slug, options]) => (options.cab ? [prices[slug] + options.cab.price] : []));

// R10 stands on the site as the base version; its page lists the others.
// Prices come from the site's one price file, so these tests check that pages show them, not what they are.
const sum = (n) => new Intl.NumberFormat('ru-RU').format(n).replace(/\s/g, ' ');
const [low, high] = [Math.min(...Object.values(versions)), Math.max(...Object.values(versions))];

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

test('every large sum on the site is a current price or the gap between two', () => {
  const all = [...Object.values(prices), ...Object.values(versions)];
  const sums = [...all, ...cabs];
  const known = new Set([...sums, ...sums.flatMap((a) => sums.map((b) => Math.abs(a - b))), pickerBudget]);
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8').replace(/&nbsp;|\s/g, ' ');
    for (const [, sum] of html.matchAll(/(\d[\d ]*\d) ₽/g)) {
      const n = Number(sum.replace(/ /g, ''));
      if (n > 500000) assert.ok(known.has(n) || quoted[page.replace(/\/?index\.html$/, '')]?.includes(n), `${page}: ${sum} ₽`);
    }
  }
});

// A sum from 10 000 ₽ on an article page is a price from the price files, a machine with its cab,
// the gap between two of those, or stands in `quoted`.
test('every sum in an article is a price from the price files or a quoted one', () => {
  const all = [...Object.values(prices), ...Object.values(versions)];
  const known = new Set([...all, ...cabs, ...partPrices, ...Object.values(attachments).flatMap((byModel) => Object.values(byModel).map((o) => o.price)).filter(Boolean)]);
  for (const a of [...all, ...cabs]) for (const b of [...all, ...cabs]) known.add(Math.abs(a - b));
  for (const { id } of articles) {
    const main = readFileSync(join('dist', id, 'index.html'), 'utf8').replace(/&nbsp;|\s/g, ' ').match(/<main[\s\S]*<\/main>/)[0];
    for (const [, sum] of main.matchAll(/(\d[\d ]*\d) ₽/g)) {
      const n = Number(sum.replace(/ /g, ''));
      if (n >= 10000) assert.ok(known.has(n) || quoted[id]?.includes(n), `/${id}/: ${sum} ₽`);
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
  assert.deepEqual([offers['@type'], offers.lowPrice, offers.highPrice, offers.offerCount], ['AggregateOffer', low, high, Object.keys(versions).length]);
});

test('the home page shows the base R10 and no other version', () => {
  const html = readFileSync('dist/index.html', 'utf8').replace(/&nbsp;|\s/g, ' ');
  assert.match(html, /class="decal"[^>]*>R10</);
  assert.match(html, /от 750 кг/);
  assert.ok(html.includes(`${sum(prices.r10)} ₽`));
  for (const [name, price] of Object.entries(versions)) if (name !== 'R10') assert.ok(!html.includes(sum(price)), name);
  assert.doesNotMatch(html, /R10 ST?\b|KBT/);
});

test('the first screen says what the machines do and gives four facts', () => {
  const hero = readFileSync('dist/index.html', 'utf8').match(/<section class="hero"[\s\S]*?<\/section>/)[0].replace(/&nbsp;|\s/g, ' ');
  assert.match(hero, /Роют траншеи[^<]*гидробур[^<]*сваи/);
  assert.deepEqual([...hero.matchAll(/<dt[^>]*>(.*?)<\/dt> ?<dd[^>]*>(.*?)<\/dd>/g)].map(([, dt, dd]) => `${dt}: ${dd}`), [
    `Цена с НДС: от ${sum(Math.min(...Object.values(prices)))} ₽`, 'Ширина машины: от 75 см', 'Глубина копания: до 2,83 м', 'Гарантия: 3 года',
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
    assert.doesNotMatch(readFileSync(join('dist', page), 'utf8'), /(?<!остальные )пят[ьи]\s+(?:мини|модел)|из пяти|все пять|остальные четыре(?! с навесом)/i, page);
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

// Machines and attachments: src/data/prices.ts. Spare parts: src/data/parts.json. A text takes a price
// as a variable: `rub(machines.r15)` in code, `{{r15}}` in Markdown. Only sums quoted from outside are typed.
test('no price is typed by hand outside the price files', () => {
  const files = readdirSync('src', { recursive: true }).filter((f) => /\.(astro|ts|mjs|md|mdx)$/.test(f) && f !== join('data', 'prices.ts'));
  for (const file of files) {
    const allowed = quoted[file.replace(/\\/g, '/').replace(/^content\/pages\/|\.md$/g, '')] ?? [];
    for (const [typed, digits] of readFileSync(join('src', file), 'utf8').matchAll(/(\d(?:[\d \u00a0]|&nbsp;)*) ?(?:₽|руб|тыс\. ?р|млн ?р)/g)) {
      const n = Number(digits.replace(/\D/g, ''));
      assert.ok(allowed.includes(n), `${file}: "${typed}" is typed by hand, take it from prices.ts or parts.ts`);
    }
  }
});

test('every spare part has one price, from the price list or rippa.group', () => {
  const { asOf, parts } = JSON.parse(readFileSync('src/data/parts.json', 'utf8'));
  assert.match(asOf, /^\d\d\.\d\d\.\d{4}$/);
  assert.ok(parts.length > 100);
  for (const p of parts) {
    assert.ok(Number.isInteger(p.price) && p.price > 0, p.name);
    assert.ok(['price list', 'rippa.group'].includes(p.priceFrom), p.name);
  }
  assert.equal(new Set(parts.map((p) => p.name)).size, parts.length, 'names are unique');
});

test('no price variable is left unfilled', () => {
  for (const page of pages) assert.doesNotMatch(readFileSync(join('dist', page), 'utf8'), /\{\{/, page);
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
  assert.deepEqual(ids, ['modeli', 'razmery', 'usloviya', 'tur', 'voprosy', 'stati']);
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
  assert.match(main, /г\. Сочи, пер\. Трунова, 7/);
  assert.match(main, /«Креатив», микрорайон Завокзальный/);
  assert.match(main, /Пн–пт, 10:00–20:00/);
  assert.match(main, /по договорённости/);
  assert.match(main, /href="https:\/\/yandex\.ru\/maps\/\?pt=39\.734379,43\.59468[^"]*"[^>]*>Открыть в Яндекс Картах/);
  assert.match(main, /openstreetmap\.org\/copyright/);
  assert.doesNotMatch(html, /коворкинг/i);
  const [org] = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.deepEqual([org['@type'], org.telephone, org.address.addressLocality], ['LocalBusiness', '+79180028650', 'Сочи']);
  assert.match(org.address.streetAddress, /пер\. Трунова, 7.*«Креатив»/);
});

test('every page names the office address in the footer and links to the contacts', () => {
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.match(html.match(/<footer[\s\S]*<\/footer>/)[0], /г\. Сочи, пер\. Трунова, 7, «Креатив», микрорайон Завокзальный[\s\S]*kontakty\//, page);
    assert.match(html.match(/<header[\s\S]*<\/header>/)[0], /kontakty\/"[^>]*>Контакты</, page);
  }
});

test('every page loads the Metrika counter once, with the cookie notice', () => {
  for (const page of pages) {
    const html = readFileSync(join('dist', page), 'utf8');
    assert.equal(html.match(new RegExp(`mc\\.yandex\\.ru/metrika/tag\\.js\\?id=${metrikaId}'`, 'g'))?.length, 1, `${page} loads the counter once`);
    assert.match(html, new RegExp(`ym\\(${metrikaId},'init'`), `${page} starts the counter`);
    assert.match(html, /id="cookie-note"[^>]* hidden/, `${page} has the cookie notice, hidden until the script shows it`);
  }
});

// The privacy page names every counter and its cookies. Rewrite it in the same change that adds or drops one.
test('the privacy page changes together with the analytics counter', () => {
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

for (const { id, title, description, h1, kind } of articles) {
  test(`/${id}/ carries its heading, title, description and structured data`, () => {
    const html = readFileSync(join('dist', id, 'index.html'), 'utf8');
    assert.equal(plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), h1);
    assert.equal(plain(html.match(/<title>(.*?)<\/title>/)[1]), title);
    assert.equal(plain(html.match(/<meta name="description" content="(.*?)"/)[1]), description);
    assert.ok(title.length <= 65, `title: ${title.length}`);
    assert.ok(description.length <= 160, `description: ${description.length}`);
    const data = jsonLd(html);
    const crumbs = data.find((d) => d['@type'] === 'BreadcrumbList').itemListElement;
    assert.equal(crumbs.length, kind === 'hub' ? 2 : 3);
    assert.match(crumbs.at(-1).item, new RegExp(`/${id}/$`));
    if (kind === 'product') {
      const { offers } = data.find((d) => d['@type'] === 'Product');
      const shown = html.replace(/&nbsp;|\s/g, ' ');
      for (const { price } of offers.offers) assert.ok(shown.includes(`${new Intl.NumberFormat('ru-RU').format(price).replace(/\s/g, ' ')} ₽`), `${price} is not in the text`);
      assert.deepEqual([offers.lowPrice, offers.highPrice, offers.offerCount], [Math.min(...offers.offers.map((o) => o.price)), Math.max(...offers.offers.map((o) => o.price)), offers.offers.length]);
    } else {
      const article = data.find((d) => d['@type'] === 'Article');
      assert.deepEqual([article.headline.replace(/\u00a0/g, ' '), article.publisher.name], [h1, 'Официальный дилер Rippa в Большом Сочи и Абхазии']);
      assert.match(article.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    }
    assert.ok(!data.some((d) => d['@type'] === 'FAQPage'), 'questions stay visible text');
    const og = html.match(/<meta property="og:image" content="https?:\/\/[^/]+([^"]+)"/)[1];
    assert.ok(existsSync(join('dist', og.slice(base.length))), og);
    assert.match(html, /<main[\s\S]*class="btn"[^>]*href="tel:|<main[\s\S]*href="tel:[^>]*class="btn"/);
  });
}

test('the notes of the drafts stay out of the site', () => {
  for (const page of pages) {
    assert.doesNotMatch(readFileSync(join('dist', page), 'utf8'), /Fill in|Sources|per_month|status: draft|::image|::tour|<!--/, page);
  }
});

test('the attachment hub stands at /navesnoe/ and the article index lists every article', () => {
  assert.equal(articles.filter((a) => a.kind === 'hub').map((a) => a.id).join(), 'navesnoe');
  const index = readFileSync('dist/stati/index.html', 'utf8');
  for (const { id, kind } of articles) if (kind !== 'product') assert.ok(index.includes(`href="${base}${id}/"`), `/stati/ does not link /${id}/`);
  const hub = readFileSync('dist/navesnoe/index.html', 'utf8');
  for (const { id, kind } of articles) if (kind === 'product') assert.ok(hub.includes(`href="${base}${id}/"`), `/navesnoe/ does not link /${id}/`);
});

test('the home page links the hubs and every page at the site root, as text', () => {
  const block = readFileSync('dist/index.html', 'utf8').match(/id="stati"[\s\S]*?<\/section>/)[0];
  for (const { id } of articles.filter((a) => !a.id.includes('/'))) assert.ok(block.includes(`href="${base}${id}/"`), id);
  assert.ok(block.includes(`href="${base}stati/"`));
  assert.doesNotMatch(block, /<img/);
});

// Links follow `options` in models.ts: a model names the attachment pages it has an option for, and no other.
test('every model page links its attachment pages, the choice guide and two upkeep articles', () => {
  const pagesOf = {
    r10: ['kovshi', 'gidrobur', 'gidromolot', 'bystrosyom', 'kabina'],
    r13: ['kovshi', 'gidrobur', 'gidromolot', 'bystrosyom'],
    r15: ['kovshi', 'gidrobur', 'gidromolot', 'bystrosyom', 'kabina'],
    r18: ['kovshi', 'gidrobur', 'gidromolot', 'bystrosyom', 'kabina'],
    r22: ['kovshi', 'gidrobur', 'gidromolot', 'bystrosyom', 'kabina'],
    r32: ['kovshi', 'gidrobur', 'gidromolot', 'kabina'],
  };
  for (const [slug, expected] of Object.entries(pagesOf)) {
    const html = readFileSync(join('dist', slug, 'index.html'), 'utf8');
    const linked = [...new Set([...html.matchAll(/href="[^"]*\/navesnoe\/([\w-]+)\/"/g)].map((m) => m[1]))];
    assert.deepEqual(linked, expected, slug);
    assert.match(html, new RegExp(`<a href="[^"]*/navesnoe/gidrobur/">Гидробур на ${slug.toUpperCase()}</a>`));
    assert.ok(html.includes(`href="${base}kakoy-mini-ekskavator-vybrat/"`), slug);
    assert.equal(new Set([...html.matchAll(/href="[^"]*\/(stati\/[\w-]+)\/"/g)].map((m) => m[1])).size, 2, slug);
  }
});

// Link policy: no orphans, three inbound links from page bodies, anchors that name the target.
test('every article has three inbound links from the text of other pages', () => {
  const inbound = Object.fromEntries([...articles.map((a) => a.id), 'stati'].map((id) => [id, new Set()]));
  for (const page of pages) {
    const from = page.replace(/\/?index\.html$/, '');
    const main = readFileSync(join('dist', page), 'utf8').match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    for (const [, href, text] of main.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
      assert.doesNotMatch(plain(text), /^(?:здесь|тут|подробнее|читать далее|по ссылке)$/i, `${page}: ${href}`);
      if (!href.startsWith(base)) continue;
      const to = href.slice(base.length).replace(/[#?].*/, '').replace(/\/$/, '');
      assert.ok(to !== from || href.includes('#') || page === 'index.html', `${page} links itself`);
      if (to in inbound && to !== from) inbound[to].add(from);
    }
  }
  for (const [id, from] of Object.entries(inbound)) assert.ok(from.size >= 3, `/${id}/ has ${from.size} inbound: ${[...from].join(', ')}`);
});

test('every tour link names a scene of the live tour', () => {
  const scenes = [...readFileSync('src/data/tour.ts', 'utf8').match(/scenes = \[([\s\S]*?)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.equal(scenes.length, 29);
  const html = readFileSync('dist/zavod-rippa/index.html', 'utf8').replaceAll('&amp;', '&');
  const linked = new Set();
  for (const page of pages) {
    for (const [, href] of readFileSync(join('dist', page), 'utf8').replaceAll('&amp;', '&').matchAll(/href="(https:\/\/tour\.ekskavator-sochi\.ru[^"]*)"/g)) {
      const scene = href.match(/^https:\/\/tour\.ekskavator-sochi\.ru\/\?lang=ru&startscene=(\w+)$/)?.[1];
      assert.ok(scenes.includes(scene), `${page}: ${href}`);
      if (page.startsWith('zavod-rippa')) linked.add(scene);
    }
  }
  assert.equal(linked.size, 29, 'the factory page opens every scene');
  // The tour is embedded once, without the home section's id, and loads on click.
  assert.match(html, /class="tour-embed/);
  assert.doesNotMatch(html, /id="tur"|<iframe/);
  assert.equal(html.match(/<img/g).length, 13);
});

test('the sitemap lists every article and both hubs', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  for (const id of [...articles.map((a) => a.id), 'stati']) assert.match(sitemap, new RegExp(`<loc>[^<]*/${id}/</loc>`), id);
});
