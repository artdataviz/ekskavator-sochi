import type { ImageMetadata } from 'astro';
import r10Bucket from '../assets/models/r10-kovsh.jpg';
import r10Auger from '../assets/models/r10-bur.jpg';
import r13Bucket from '../assets/models/r13-kovsh.jpg';
import r13Auger from '../assets/models/r13-bur.jpg';
import r15Bucket from '../assets/models/r15-kovsh.jpg';
import r15Auger from '../assets/models/r15-bur.jpg';
import r18Bucket from '../assets/models/r18-kovsh.jpg';
import r18Auger from '../assets/models/r18-bur.jpg';
import r22Bucket from '../assets/models/r22-kovsh.jpg';
import r22Auger from '../assets/models/r22-bur.jpg';

/** The day prices and specs were copied from rippa.group. */
export const pricesAsOf = '29.11.2026';

export interface Model {
  slug: string;
  /** Latin name, used in running text. */
  name: string;
  /** Name as rippa.group writes it: Cyrillic, then Latin. */
  fullName: string;
  price: number;
  photos: { bucket: ImageMetadata; auger: ImageMetadata };
  /** Numbers for the scale drawing, in metres. */
  size: { width: number; widthOut?: number; depth: number; bucketWidth: number };
  /** rippa.group wins where it and the factory brochure disagree. */
  spec: {
    mass: string;
    depth: string;
    power: string;
    engine: string;
    bucket: string;
    length: string;
    width: string;
    height: string;
    digHeight: string;
    speed: string;
  };
  /** From the factory brochure: rippa.group does not give these figures. */
  brochure: { reach: string; force: string; bucketWidth: string; fuel?: string };
  headline: string;
  description: string;
  lead: string;
  fits: { title: string; text: string }[];
  others: { slug: string; text: string }[];
  options: { name: string; price?: number }[];
}

export const models: Model[] = [
  {
    slug: 'r10',
    name: 'R10',
    fullName: 'Р10 (R10)',
    price: 609000,
    photos: { bucket: r10Bucket, auger: r10Auger },
    size: { width: 0.903, depth: 1.85, bucketWidth: 0.3 },
    spec: {
      mass: 'от 750 кг',
      depth: '1,65 / 1,85 м',
      power: '10 / 12 л.с.',
      engine: 'Синлин / Кубота (Xinlin / Kubota)',
      bucket: '0,014 м³',
      length: '2,28 м',
      width: '0,903 м',
      height: '2,264 м',
      digHeight: '3,01 м',
      speed: '1,8 км/ч',
    },
    brochure: { reach: '3,23 м', force: '9,2 кН', bucketWidth: '300 мм' },
    headline: 'Самый недорогой из пяти',
    description:
      'R10 весит от 750 кг, копает на 1,65 или 1,85 м и стоит 609 000 ₽ с НДС. Характеристики, навеска с ценами, гарантия 3 года и лизинг в Сочи.',
    lead: 'R10 — самый лёгкий и недорогой экскаватор Rippa на этом сайте. Он весит от 750 кг, копает на 1,65 или 1,85 м и занимает в ширину 90,3 см.',
    fits: [
      {
        title: 'Свой участок',
        text: 'Роет траншеи под воду и кабель, ямы под деревья и столбы забора. Ковш 300 мм не разбирает лишний грунт.',
      },
      {
        title: 'Подработка',
        text: 'R10 дешевле следующей по цене модели, R15, на 610 000 ₽. С него проще начать, если вы берёте первые заказы.',
      },
      {
        title: 'Узкий двор',
        text: 'Измерьте самое узкое место на пути к работам. Машине нужно 90,3 см и запас по бокам.',
      },
    ],
    others: [
      { slug: 'r13', text: 'Проход меньше 90 см? R13 сдвигает гусеницы до 75 см.' },
      { slug: 'r18', text: 'Нужно глубже 1,85 м? R18 достаёт до 2,42 м.' },
    ],
    options: [
      { name: 'Кабина', price: 95000 },
      { name: 'Ковш 300 мм', price: 23000 },
      { name: 'Гидробур 1000 мм', price: 49000 },
      { name: 'Гидромолот', price: 79000 },
      { name: 'Механический грейфер', price: 47000 },
    ],
  },
  {
    slug: 'r13',
    name: 'R13',
    fullName: 'Р13 (R13)',
    price: 1279000,
    photos: { bucket: r13Bucket, auger: r13Auger },
    size: { width: 0.75, widthOut: 0.99, depth: 1.85, bucketWidth: 0.4 },
    spec: {
      mass: '1 280 кг',
      depth: 'до 1,85 м',
      power: '14 л.с.',
      engine: 'Кубота D722 (Kubota D722)',
      bucket: '0,03 м³',
      length: '2,32 м',
      width: '0,75 / 0,99 м',
      height: '2,29 м',
      digHeight: '3,01 м',
      speed: '1,8 / 2,8 км/ч',
    },
    brochure: { reach: '3,35 м', force: '9,8 кН', bucketWidth: '400 мм', fuel: '1,1–1,5 л/ч' },
    headline: 'Ширина 75 см',
    description:
      'R13 сдвигает гусеницы до 75 см и копает до 1,85 м. Кубота D722, 14 л.с., 1 279 000 ₽ с НДС. Характеристики, навеска и условия покупки в Сочи.',
    lead: 'R13 сдвигает гусеницы до 75 см и заезжает туда, где не помещаются остальные четыре модели. На месте он раздвигает их до 99 см и стоит устойчивее.',
    fits: [
      {
        title: 'Калитка и проход между домами',
        text: 'R13 занимает 75 см. Следующей по ширине модели, R10, нужно уже 90,3 см.',
      },
      {
        title: 'Сад и питомник',
        text: 'Гидробур делает ямы под саженцы. Ковш 400 мм копает канавы под дренаж и полив.',
      },
      {
        title: 'Заказы каждый день',
        text: 'Дизель Кубота D722 расходует 1,1–1,5 л/ч по данным завода. Две скорости хода: 1,8 и 2,8 км/ч.',
      },
    ],
    others: [
      { slug: 'r15', text: 'Проход от метра? У R15 тот же двигатель, а цена ниже на 60 000 ₽.' },
      { slug: 'r18', text: 'Нужно глубже 1,85 м? R18 достаёт до 2,42 м.' },
    ],
    options: [
      { name: 'Ковш 400 мм', price: 15000 },
      { name: 'Гидробур 1000 мм', price: 49000 },
      { name: 'Гидромолот', price: 79000 },
      { name: 'Механический грейфер', price: 47000 },
      { name: 'Вилы 400 мм', price: 19000 },
      { name: 'Гидравлический быстросъём', price: 29000 },
      { name: 'Удлинитель стрелы 500 мм', price: 25000 },
    ],
  },
  {
    slug: 'r15',
    name: 'R15',
    fullName: 'Р15 (R15)',
    price: 1219000,
    photos: { bucket: r15Bucket, auger: r15Auger },
    size: { width: 0.99, widthOut: 1.19, depth: 1.82, bucketWidth: 0.4 },
    spec: {
      mass: '1 380 кг',
      depth: '1,82 м',
      power: '14 л.с.',
      engine: 'Кубота D722 (Kubota D722)',
      bucket: '0,018 м³',
      length: '2,327 м',
      width: '0,99 / 1,19 м',
      height: '2,243 м',
      digHeight: '3,046 м',
      speed: '1,5–3,0 км/ч',
    },
    brochure: { reach: '3,27 м', force: '10,4 кН', bucketWidth: '400 мм', fuel: '1,1–1,5 л/ч' },
    headline: 'Копает вдоль стены',
    description:
      'R15 с поворотной стрелой и бортовым компьютером: 1 380 кг, 14 л.с., глубина 1,82 м. Цена 1 219 000 ₽ с НДС, кабина и навеска отдельно.',
    lead: 'R15 нужен, если проход шире метра. За 1 219 000 ₽ вы получаете дизель Кубота D722, поворотную стрелу и бортовой компьютер.',
    fits: [
      {
        title: 'Траншея у фундамента',
        text: 'Поворотная стрела уводит ковш вбок. Машина едет вдоль стены или забора и копает рядом с ними.',
      },
      {
        title: 'Участок и малый бизнес',
        text: 'R15 весит 1 380 кг, на 100 кг больше R13. Гусеницы раздвигаются до 1,19 м.',
      },
      {
        title: 'Работа под дождём',
        text: 'Кабина для R15 стоит 105 000 ₽ и закрывает оператора от дождя и ветра.',
      },
    ],
    others: [
      { slug: 'r13', text: 'Проход меньше метра? R13 сдвигает гусеницы до 75 см.' },
      { slug: 'r18', text: 'Много грунта? Ковш R18 больше в 2,5 раза: 0,045 м³.' },
    ],
    options: [
      { name: 'Кабина', price: 105000 },
      { name: 'Ковш 400 мм', price: 15000 },
      { name: 'Гидробур 1000 мм', price: 49000 },
      { name: 'Гидромолот', price: 79000 },
      { name: 'Механический грейфер', price: 47000 },
      { name: 'Вилы 400 мм', price: 19000 },
    ],
  },
  {
    slug: 'r18',
    name: 'R18',
    fullName: 'Р18 (R18)',
    price: 1769000,
    photos: { bucket: r18Bucket, auger: r18Auger },
    size: { width: 0.989, widthOut: 1.309, depth: 2.42, bucketWidth: 0.4 },
    spec: {
      mass: '1 835 кг',
      depth: '2,42 м',
      power: '16 л.с.',
      engine: 'Кубота D902 (Kubota D902)',
      bucket: '0,045 м³',
      length: '2,527 м',
      width: '0,989 / 1,309 м',
      height: '2,349 м',
      digHeight: '3,4 м',
      speed: '1,8 / 4,5 км/ч',
    },
    brochure: { reach: '3,98 м', force: '12,8 кН', bucketWidth: '400 мм', fuel: '1,5–1,8 л/ч' },
    headline: 'Копает глубже всех',
    description:
      'R18 копает на 2,42 м, глубже остальных моделей. 1 835 кг, Кубота D902, 16 л.с., 1 769 000 ₽ с НДС. Гарантия 3 года, лизинг для ИП и ООО.',
    lead: 'R18 копает на 2,42 м — глубже остальных моделей на этом сайте. Со сдвинутыми гусеницами он занимает 98,9 см, почти как R15.',
    fits: [
      {
        title: 'Глубокая траншея',
        text: 'R18 достаёт на 13 см глубже R22. Стоит он на 570 000 ₽ меньше.',
      },
      {
        title: 'Стройка',
        text: 'Ковш 0,045 м³ и усилие копания 12,8 кН по данным завода. Гусеницы раздвигаются до 1,309 м.',
      },
      {
        title: 'Переезды по объекту',
        text: 'Вторая скорость — 4,5 км/ч. Это самый быстрый ход среди пяти моделей.',
      },
    ],
    others: [
      { slug: 'r22', text: 'Нужна кабина в комплекте? Она есть у R22.' },
      { slug: 'r13', text: 'Проход меньше метра? R13 сдвигает гусеницы до 75 см.' },
    ],
    options: [
      { name: 'Кабина', price: 145000 },
      { name: 'Ковш', price: 40000 },
      { name: 'Гидробур 1200 мм', price: 55000 },
      { name: 'Гидромолот', price: 85000 },
      { name: 'Гидравлический быстросъём', price: 39000 },
      { name: 'Рыхлитель-коготь', price: 20000 },
    ],
  },
  {
    slug: 'r22',
    name: 'R22',
    fullName: 'Р22 (R22)',
    price: 2339000,
    photos: { bucket: r22Bucket, auger: r22Auger },
    size: { width: 1.3, widthOut: 1.5, depth: 2.29, bucketWidth: 0.45 },
    spec: {
      mass: '2 265 кг',
      depth: '2,29 м',
      power: '18 л.с.',
      engine: 'Кубота D1105 (Kubota D1105)',
      bucket: '0,054 м³',
      length: '2,824 м',
      width: '1,3 / 1,5 м',
      height: '2,897 м',
      digHeight: '3,761 м',
      speed: '2,1 / 4 км/ч',
    },
    brochure: { reach: '4,26 м', force: '18,4 кН', bucketWidth: '450 мм' },
    headline: 'Кабина в комплекте',
    description:
      'R22 с кабиной: 2 265 кг, Кубота D1105, 18 л.с., ковш 0,054 м³, глубина 2,29 м. Цена 2 339 000 ₽ с НДС, гарантия 3 года, лизинг для ИП и ООО.',
    lead: 'R22 — самая тяжёлая и мощная модель на этом сайте: 2 265 кг и 18 л.с. Кабина входит в комплект за 2 339 000 ₽.',
    fits: [
      {
        title: 'Смена в любую погоду',
        text: 'Закрытая кабина защищает оператора от дождя, ветра и пыли. Доплачивать за неё не нужно.',
      },
      {
        title: 'Большой объём грунта',
        text: 'Ковш 0,054 м³ берёт на 20 % больше, чем ковш R18.',
      },
      {
        title: 'Вылет и высота',
        text: 'Ковш достаёт на 3,761 м вверх. По вылету R22 тоже первый: 4,26 м по данным завода.',
      },
    ],
    others: [
      { slug: 'r18', text: 'Нужно глубже 2,29 м? R18 достаёт до 2,42 м.' },
      { slug: 'r18', text: 'Проход меньше 1,3 м? R18 занимает 98,9 см.' },
    ],
    options: [
      { name: 'Ковш', price: 40000 },
      { name: 'Гидробур 1000 мм', price: 69000 },
      { name: 'Гидромолот', price: 89000 },
      { name: 'Поворотный гидравлический грейфер', price: 145000 },
      { name: 'Механический быстросъём' },
      { name: 'Рыхлитель-коготь', price: 25000 },
      { name: 'Удлинитель стрелы 500 мм', price: 35000 },
    ],
  },
];

export const bySlug = (slug: string) => {
  const model = models.find((m) => m.slug === slug);
  if (!model) throw new Error(`Unknown model: ${slug}`);
  return model;
};

/** Non-breaking spaces, so numbers stay with their units. */
export const nb = (s: string) => s.replace(/ /g, '\u00a0');

export const rub = (n: number) => nb(`${new Intl.NumberFormat('ru-RU').format(n)} ₽`);
