// Spare parts from rippa.group/zapchasti/. `npm run parts` rewrites parts.json; texts read prices through here.
import data from './parts.json';

export interface Part {
  /** The maker's article number, e.g. LP0101010025. */
  sku: string;
  name: string;
  /** The page name on rippa.group: `${partsSource}${slug}/`. */
  slug: string;
  category: string | null;
  /** Roubles with VAT, as rippa.group showed it on `partsAsOf`. */
  price: number;
  inStock: boolean;
  /** Latin model names the part fits, e.g. ['R13', 'R15']. */
  fits: string[];
}

/** The day `npm run parts` last copied the catalogue. */
export const partsAsOf: string = data.asOf;
export const partsSource: string = data.source;
export const parts: Part[] = data.parts;

/** One part by article number or by page name. Stops the build when it is gone from the catalogue. */
export const part = (id: string) => {
  const found = parts.filter((p) => p.sku === id || p.slug === id);
  if (found.length !== 1) throw new Error(`${found.length} parts match "${id}": use a page name from parts.json.`);
  return found[0];
};

/** Parts that fit a model, by its Latin name: partsFor('R15'). */
export const partsFor = (model: string) => parts.filter((p) => p.fits.includes(model));
