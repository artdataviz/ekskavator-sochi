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
import r32Bucket from '../assets/models/r32-kovsh.jpg';
import r32Auger from '../assets/models/r32-bur.jpg';
import r10Cutout from '../assets/cutouts/r10.webp';
import r13Cutout from '../assets/cutouts/r13.webp';
import r15Cutout from '../assets/cutouts/r15.webp';
import r18Cutout from '../assets/cutouts/r18.webp';
import r22Cutout from '../assets/cutouts/r22.webp';
import r32Cutout from '../assets/cutouts/r32.webp';

/** The day machine prices were copied from the retail price list for Sochi. */
export const pricesAsOf = '30.11.2026';

export interface Model {
  slug: string;
  /** Latin name, used in running text. */
  name: string;
  /** All versions, from the price list; specs of each from rippa.group. */
  versions?: { name: string; boom: string; tracks: string; depth: string; engine: string; price: number }[];
  /** Name as rippa.group writes it: Cyrillic, then Latin. */
  fullName: string;
  price: number;
  /** The cut-out is the maker's render on a transparent background, for the home page. */
  photos: { bucket: ImageMetadata; auger: ImageMetadata; cutout: ImageMetadata };
  /** Numbers for the scale drawing, in metres. */
  size: { width: number; widthOut?: number; depth: number; bucketWidth: number };
  /** rippa.group wins where it and the factory brochure disagree. R32 follows its R32-4 PRO brochure. */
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
  /** What the cab in the price includes; absent when the cab is extra or not sold. */
  cab?: string;
  /** Stock label, when it does not name the Krasnodar warehouse. */
  stock?: string;
  options: { name: string; price?: number }[];
}

export const models: Model[] = [
  {
    slug: 'r10',
    name: 'R10',
    versions: [
      { name: 'R10', boom: 'без поворота', tracks: 'обычные, 0,903 м', depth: '1,65 м', engine: 'Синлин', price: 629000 },
      { name: 'R10 S', boom: 'поворотная', tracks: 'обычные', depth: '1,83 м', engine: 'Синлин', price: 669000 },
      { name: 'R10 ST', boom: 'поворотная', tracks: 'раздвижные, 0,912–1,212 м', depth: '1,83 м', engine: 'Синлин', price: 729000 },
      { name: 'R10 KBT ST', boom: 'поворотная', tracks: 'раздвижные, 0,912–1,212 м', depth: '1,83 м', engine: 'Кубота', price: 934000 },
    ],
    fullName: 'Р10 (R10)',
    price: 629000,
    photos: { bucket: r10Bucket, auger: r10Auger, cutout: r10Cutout },
    size: { width: 0.903, depth: 1.65, bucketWidth: 0.3 },
    spec: {
      mass: 'от 750 кг',
      depth: '1,65 м',
      power: '10 л.с.',
      engine: 'Синлин 192F (Xinlin 192F)',
      bucket: '0,014 м³',
      length: '2,28 м',
      width: '0,903 м',
      height: '2,264 м',
      digHeight: '3,01 м',
      speed: '1,8 км/ч',
    },
    brochure: { reach: '3,23 м', force: '9,2 кН', bucketWidth: '300 мм' },
    headline: 'Самый недорогой из шести',
    description:
      'Четыре версии R10: от 629 000 ₽ до 934 000 ₽ с НДС. Базовая копает на 1,65 м, с поворотной стрелой — на 1,83 м. Навеска с ценами, гарантия 3 года.',
    lead: 'R10 — самый лёгкий и недорогой экскаватор Rippa на этом сайте. Базовая R10 копает на 1,65 м, версии с поворотной стрелой — на 1,83 м.',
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
      { slug: 'r18', text: 'Нужно глубже 1,83 м? R18 достаёт до 2,42 м.' },
    ],
    stock: 'В наличии',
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
    price: 1299000,
    photos: { bucket: r13Bucket, auger: r13Auger, cutout: r13Cutout },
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
      'R13 сдвигает гусеницы до 75 см и копает до 1,85 м. Кубота D722, 14 л.с., 1 299 000 ₽ с НДС. Характеристики, навеска и условия покупки в Сочи.',
    lead: 'R13 сдвигает гусеницы до 75 см и заезжает туда, где не помещаются остальные пять моделей. На месте он раздвигает их до 99 см и стоит устойчивее.',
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
    price: 1239000,
    photos: { bucket: r15Bucket, auger: r15Auger, cutout: r15Cutout },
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
      'R15 с поворотной стрелой и бортовым компьютером: 1 380 кг, 14 л.с., глубина 1,82 м. Цена 1 239 000 ₽ с НДС, кабина и навеска отдельно.',
    lead: 'R15 нужен, если проход шире метра. За 1 239 000 ₽ вы получаете дизель Кубота D722, поворотную стрелу и бортовой компьютер.',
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
    price: 1809000,
    photos: { bucket: r18Bucket, auger: r18Auger, cutout: r18Cutout },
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
    headline: '2,42 м вглубь, 98,9 см вширь',
    description:
      'R18 копает на 2,42 м и занимает в ширину 98,9 см. 1 835 кг, Кубота D902, 16 л.с., 1 809 000 ₽ с НДС. Гарантия 3 года, лизинг для ИП и ООО.',
    lead: 'R18 копает на 2,42 м — глубже всех моделей уже полутора метров. Со сдвинутыми гусеницами он занимает 98,9 см, почти как R15.',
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
        text: 'Вторая скорость — 4,5 км/ч. Это самый быстрый ход среди шести моделей.',
      },
    ],
    others: [
      { slug: 'r32', text: 'Нужно глубже 2,42 м? R32 достаёт до 2,83 м.' },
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
    price: 2379000,
    photos: { bucket: r22Bucket, auger: r22Auger, cutout: r22Cutout },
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
      'R22 с кабиной: 2 265 кг, Кубота D1105, 18 л.с., ковш 0,054 м³, глубина 2,29 м. Цена 2 379 000 ₽ с НДС, гарантия 3 года, лизинг для ИП и ООО.',
    lead: 'R22 весит 2 265 кг и развивает 18 л.с. Кабина входит в комплект за 2 379 000 ₽, это самая низкая цена машины с кабиной в комплекте на этом сайте.',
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
        text: 'Ковш достаёт на 3,761 м вверх. Вылет — 4,26 м по данным завода. Больше только у R32: 4,83 м.',
      },
    ],
    others: [
      { slug: 'r32', text: 'Нужно глубже 2,29 м? R32 достаёт до 2,83 м.' },
      { slug: 'r18', text: 'Проход меньше 1,3 м? R18 занимает 98,9 см.' },
    ],
    cab: 'в комплекте',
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
  {
    slug: 'r32',
    name: 'R32',
    fullName: 'Р32 (R32)',
    price: 2889000,
    photos: { bucket: r32Bucket, auger: r32Auger, cutout: r32Cutout },
    size: { width: 1.55, depth: 2.83, bucketWidth: 0.4 },
    spec: {
      mass: '3 219 кг',
      depth: '2,83 м',
      power: '24,8 л.с.',
      engine: 'Кубота V1505 (Kubota V1505)',
      bucket: '0,08 м³',
      length: '2,921 м',
      width: '1,55 м',
      height: '2,369 м',
      digHeight: '4,563 м',
      speed: '1,8 / 2,8 км/ч',
    },
    brochure: { reach: '4,83 м', force: '27 кН', bucketWidth: '400 мм' },
    headline: 'Копает глубже всех',
    description:
      'R32 копает на 2,83 м, глубже остальных моделей. 3 219 кг, Кубота V1505, 24,8 л.с., кабина с кондиционером, 2 889 000 ₽ с НДС. Гарантия 3 года.',
    lead: 'R32 — самая тяжёлая и мощная модель на этом сайте: 3 219 кг и 24,8 л.с. Он копает на 2,83 м, на 41 см глубже R18.',
    fits: [
      {
        title: 'Котлован и глубокая траншея',
        text: 'R32 достаёт на 54 см глубже R22. Усилие копания — 27 кН против 18,4 кН у R22 по данным завода.',
      },
      {
        title: 'Большой объём грунта',
        text: 'Ковш 0,08 м³ берёт почти в полтора раза больше, чем ковш R22.',
      },
      {
        title: 'Смена в жару и холод',
        text: 'Кабина с кондиционером и отоплением входит в комплект. Доплачивать за неё не нужно.',
      },
    ],
    others: [
      { slug: 'r22', text: 'Проход меньше 1,55 м? R22 занимает 1,3 м и стоит на 510 000 ₽ меньше.' },
      { slug: 'r18', text: 'Проход около метра? R18 занимает 98,9 см и копает на 2,42 м.' },
    ],
    cab: 'в комплекте',
    stock: 'В наличии',
    options: [
      { name: 'Ковш с зубьями 30 см', price: 36000 },
      { name: 'Сплошной ковш 100 см', price: 51000 },
      { name: 'Планировочный ковш 80 см', price: 73000 },
      { name: 'Планировочный ковш 100 см', price: 78000 },
      { name: 'Усиленный гидробур 150 × 30 см', price: 189000 },
      { name: 'Угловой гидромолот', price: 78000 },
      { name: 'Рыхлитель-коготь', price: 23000 },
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
