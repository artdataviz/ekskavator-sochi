import { models, type Model } from './models';

/** Which options of `models.ts` each page under `/navesnoe/` sells, and the word a link uses for them. */
const kinds: { page: string; words: [RegExp, string][] }[] = [
  { page: 'kovshi', words: [[/ковш/i, 'ковш']] },
  { page: 'gidrobur', words: [[/гидробур/i, 'гидробур']] },
  { page: 'gidromolot', words: [[/гидромолот/i, 'гидромолот']] },
  { page: 'bystrosyom', words: [[/грейфер/i, 'грейфер'], [/вилы/i, 'вилы'], [/быстросъём/i, 'быстросъём']] },
  { page: 'kabina', words: [[/кабина/i, 'кабина']] },
];

const list = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} и ${words.at(-1)}` : words[0]);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The attachment pages a model has an option for, each with its link text: «Грейфер и быстросъём на R22». */
export function attachmentPages(model: Model) {
  return kinds.flatMap(({ page, words }) => {
    const options = model.options.filter((o) => words.some(([re]) => re.test(o.name)));
    const found = words.filter(([re]) => options.some((o) => re.test(o.name))).map(([, word]) => word);
    if (page === 'kabina' && model.cab) found.push('кабина');
    if (!found.length) return [];
    const text = page === 'kovshi' && options.length > 1 ? 'ковши' : list(found);
    return [{ page, options, label: `${capital(text)} на ${model.name}` }];
  });
}

/** Every priced option a page under `/navesnoe/` sells, for its structured data. */
export function offersOf(page: string) {
  return models.flatMap((model) =>
    (attachmentPages(model).find((a) => a.page === page)?.options ?? [])
      .filter((o) => o.price)
      .map((o) => ({ name: `${o.name} для Rippa ${model.name}`, price: o.price!, slug: model.slug })),
  );
}
