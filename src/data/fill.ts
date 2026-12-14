// Fills the price variables of a text: `{{r15}}` becomes the price of the R15 in roubles.
// The Markdown pages in src/content/pages use them in the body and in the front matter, so no text types a price.
// Keep the imports loadable by plain Node: the tests fill the same texts.
import { attachments, gap, machines, nb, pricesAsOf, r10Versions, rub } from './prices.ts';
import data from './parts.json' with { type: 'json' };

/** A number as the site shows it, without the rouble sign: "934 000". */
const num = (n: number) => nb(new Intl.NumberFormat('ru-RU').format(n));

/** The price of a spare part by article number or rippa.group page name. */
function partPrice(id: string) {
  const prices = new Set(data.parts.filter((p) => p.sku === id || p.slug === id).map((p) => p.price));
  if (prices.size !== 1) throw new Error(`${prices.size} prices for the part "${id}" in parts.json`);
  return [...prices][0];
}

const strict = <T extends object>(what: string, target: T) =>
  new Proxy(target, {
    get(obj, name) {
      if (typeof name === 'string' && !(name in obj)) throw new Error(`no ${what} "${name}"`);
      return obj[name as keyof T];
    },
  });

/**
 * What a text can write between `{{` and `}}`. A number comes out as a sum in roubles, a string as it is.
 *
 * - `r10` … `r32`: machine prices; `r10s`, `r10st`, `r10kbt`: the other R10 versions.
 * - `att.r15.cab`: an attachment, by the names in prices.ts.
 * - `lowest.hammer`, `highest.hammer`: the range of an attachment over the models; `lowest.bucket` takes every kind of bucket.
 * - `part.LP0102110002`: a spare part by article number; `_` stands for `-`. A rippa.group page name works too.
 * - `cheapest('Фильтры')`, `dearest('Гидроцилиндр')`: the range of spare parts by category, or by how the name starts.
 * - Sums: `r10 + att.r10.cab`. `gap(r22, r18)`: a difference that stops the build when it turns negative.
 * - `hours(r10, 2000)`: hours of rent at that rate the price pays for, rounded up. `percent(a, b)`: a as a share of b.
 * - `num(…)`: the number without "₽". `min`, `max`, `round`. `pricesAsOf`, `partsAsOf`: the dates.
 */
const scope = {
  ...machines,
  r10s: r10Versions['R10 S'],
  r10st: r10Versions['R10 ST'],
  r10kbt: r10Versions['R10 KBT ST'],
  att: strict(
    'model',
    Object.fromEntries(
      Object.entries(attachments).map(([slug, options]) => [
        slug,
        strict(`attachment of ${slug}`, Object.fromEntries(Object.entries(options).map(([name, o]) => [name, 'price' in o ? o.price : undefined]))),
      ]),
    ),
  ),
  part: new Proxy({}, { get: (_, name) => partPrice(String(name).replace(/_/g, '-')) }),
  lowest: new Proxy({}, { get: (_, kind) => Math.min(...ofKind(String(kind))) }),
  highest: new Proxy({}, { get: (_, kind) => Math.max(...ofKind(String(kind))) }),
  cheapest: (group: string) => Math.min(...inGroup(group)),
  dearest: (group: string) => Math.max(...inGroup(group)),
  hours: (price: number, rate: number) => num(Math.ceil(price / rate)),
  percent: (a: number, b: number) => num(Math.round((a / b) * 100)),
  gap: (a: number, b: number) => gap(a, b),
  num,
  min: Math.min,
  max: Math.max,
  round: Math.round,
  pricesAsOf,
  partsAsOf: data.asOf,
};

function inGroup(group: string) {
  const prices = data.parts.filter((p) => p.category === group || p.name.startsWith(group)).map((p) => p.price);
  if (!prices.length) throw new Error(`no spare parts in the category or with a name from "${group}"`);
  return prices;
}

function ofKind(kind: string) {
  const prices = Object.values(attachments).flatMap((options) => Object.entries(options).flatMap(([name, o]) => (name.startsWith(kind) && 'price' in o ? [o.price] : [])));
  if (!prices.length) throw new Error(`no attachment "${kind}" with a price`);
  return prices;
}

const names = Object.keys(scope);
const values = Object.values(scope);

export function fill(text: string) {
  return text.replace(/\{\{(.+?)\}\}/g, (_, raw: string) => {
    // Markdown curls the quotes of a rendered text.
    const expr = raw.replace(/&#39;|&#x27;|[‘’]/g, "'").replace(/&quot;|[“”]/g, '"').trim();
    try {
      const value = new Function(...names, `"use strict"; return (${expr});`)(...values);
      if (typeof value === 'string') return value;
      if (Number.isInteger(value) && value > 0) return rub(value);
      throw new Error(`it gives ${value}`);
    } catch (err) {
      throw new Error(`Price variable {{${raw}}}: ${(err as Error).message}`);
    }
  });
}
