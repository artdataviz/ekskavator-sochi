// The only place a machine or attachment price is typed. Pages, texts and tests read it from here.
// Spare parts have their own generated file: see parts.ts.
// Keep this file free of imports: the tests load it straight from Node.

/** The day machine prices were copied from the retail price list for Sochi. */
export const pricesAsOf = '30.11.2026';

/** The last day the prices hold, ISO 8601: priceValidUntil of every schema.org Offer. */
export const pricesValidUntil = '2027-01-31';

/** R10 is sold in four versions; the site shows the base one as the R10 price. */
export const r10Versions = { 'R10': 629000, 'R10 S': 669000, 'R10 ST': 729000, 'R10 KBT ST': 934000 } as const;

export const machines = {
  r10: r10Versions['R10'],
  r13: 1299000,
  r15: 1239000,
  r18: 1809000,
  r22: 2379000,
  r32: 2889000,
} as const;

export type Slug = keyof typeof machines;

/** Attachments and options by model, in the order the model page lists them. No price means "on request". */
export const attachments = {
  r10: {
    cab: { name: 'Кабина', price: 95000 },
    bucket: { name: 'Ковш 300 мм', price: 23000 },
    auger: { name: 'Гидробур 1000 мм', price: 49000 },
    hammer: { name: 'Гидромолот', price: 79000 },
    grapple: { name: 'Механический грейфер', price: 47000 },
  },
  r13: {
    bucket: { name: 'Ковш 400 мм', price: 15000 },
    auger: { name: 'Гидробур 1000 мм', price: 49000 },
    hammer: { name: 'Гидромолот', price: 79000 },
    grapple: { name: 'Механический грейфер', price: 47000 },
    forks: { name: 'Вилы 400 мм', price: 19000 },
    quickCoupler: { name: 'Гидравлический быстросъём', price: 29000 },
    boomExtension: { name: 'Удлинитель стрелы 500 мм', price: 25000 },
  },
  r15: {
    cab: { name: 'Кабина', price: 105000 },
    bucket: { name: 'Ковш 400 мм', price: 15000 },
    auger: { name: 'Гидробур 1000 мм', price: 49000 },
    hammer: { name: 'Гидромолот', price: 79000 },
    grapple: { name: 'Механический грейфер', price: 47000 },
    forks: { name: 'Вилы 400 мм', price: 19000 },
  },
  r18: {
    cab: { name: 'Кабина', price: 145000 },
    bucket: { name: 'Ковш', price: 40000 },
    auger: { name: 'Гидробур 1200 мм', price: 55000 },
    hammer: { name: 'Гидромолот', price: 85000 },
    quickCoupler: { name: 'Гидравлический быстросъём', price: 39000 },
    ripper: { name: 'Рыхлитель-коготь', price: 20000 },
  },
  r22: {
    bucket: { name: 'Ковш', price: 40000 },
    auger: { name: 'Гидробур 1000 мм', price: 69000 },
    hammer: { name: 'Гидромолот', price: 89000 },
    grapple: { name: 'Поворотный гидравлический грейфер', price: 145000 },
    quickCoupler: { name: 'Механический быстросъём' },
    ripper: { name: 'Рыхлитель-коготь', price: 25000 },
    boomExtension: { name: 'Удлинитель стрелы 500 мм', price: 35000 },
  },
  r32: {
    bucket: { name: 'Ковш с зубьями 30 см', price: 36000 },
    bucketSolid: { name: 'Сплошной ковш 100 см', price: 51000 },
    bucketGrading80: { name: 'Планировочный ковш 80 см', price: 73000 },
    bucketGrading100: { name: 'Планировочный ковш 100 см', price: 78000 },
    auger: { name: 'Усиленный гидробур 150 × 30 см', price: 189000 },
    hammer: { name: 'Угловой гидромолот', price: 78000 },
    ripper: { name: 'Рыхлитель-коготь', price: 23000 },
  },
} as const satisfies Record<Slug, Record<string, { name: string; price?: number }>>;

/** The budget line of the model picker on the home page. */
export const pickerBudget = 700000;

/** Non-breaking spaces, so numbers stay with their units. */
export const nb = (s: string) => s.replace(/ /g, ' ');

/** A sum as the site shows it: "1 239 000 ₽". */
export const rub = (n: number) => nb(`${new Intl.NumberFormat('ru-RU').format(n)} ₽`);

/** How much dearer `a` is than `b`, for texts like "стоит на … меньше". Stops the build when the text would turn false. */
export const gap = (a: number, b: number) => {
  if (a <= b) throw new Error(`The text says ${a} is more than ${b}: rewrite it for the new prices.`);
  return rub(a - b);
};
