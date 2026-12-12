import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Articles and attachment pages. The file path is the address: `stati/gusenitsy.md` is `/stati/gusenitsy/`. */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(65),
      description: z.string().max(160),
      h1: z.string(),
      /** How other pages name this one in a link: the words people search. */
      link: z.string(),
      /** `product` has prices in `models.ts`; `hub` is `/navesnoe/`. */
      kind: z.enum(['article', 'product', 'hub']),
      /** The group on `/stati/`. */
      topic: z.enum(['buy', 'maker', 'care']).optional(),
      published: z.coerce.date(),
      /** The day the laws quoted on the page were last read. */
      lawChecked: z.coerce.date().optional(),
      /** The first one is also the `og:image`. */
      images: z.array(z.object({ src: image(), alt: z.string() })).min(1),
      /** An entry with an anchor is linked in the body; one without shows under the text. */
      related: z.array(z.object({ url: z.string(), anchor: z.string().optional() })).default([]),
    }),
});

export const collections = { pages };
