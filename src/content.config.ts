import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { fill } from './data/fill.ts';

/** A front matter text: its price variables are filled before the length is checked. */
const text = (max?: number) => z.string().transform(fill).pipe(max ? z.string().max(max) : z.string());

/** Articles and attachment pages. The file path is the address: `stati/gusenitsy.md` is `/stati/gusenitsy/`. */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: text(65),
      description: text(160),
      h1: text(),
      /** How other pages name this one in a link: the words people search. */
      link: text(),
      /** `product` has prices in `models.ts`; `hub` is `/navesnoe/`. */
      kind: z.enum(['article', 'product', 'hub']),
      /** The group on `/stati/`. */
      topic: z.enum(['buy', 'maker', 'care']).optional(),
      published: z.coerce.date(),
      /** The day the text last changed in substance. Goes to `dateModified` and the sitemap. */
      updated: z.coerce.date().optional(),
      /** The day the laws quoted on the page were last read. */
      lawChecked: z.coerce.date().optional(),
      /** The first one is also the `og:image`. */
      images: z.array(z.object({ src: image(), alt: text() })).min(1),
      /** An entry with an anchor is linked in the body; one without shows under the text. */
      related: z.array(z.object({ url: z.string(), anchor: z.string().optional() })).default([]),
    }),
});

export const collections = { pages };
