// Spare parts: the one source for their prices. `npm run parts` writes parts.json; pages and texts read it through here.
import data from './parts.json';

export interface Part {
  /** The maker's article number, e.g. LP0101010025. The price list leaves it out for some parts. */
  sku: string | null;
  name: string;
  /** The page name on rippa.group: `${partsSource}${slug}/`. Null for a part only the price list has. */
  slug: string | null;
  category: string | null;
  /** Roubles with VAT, as of `partsAsOf`. */
  price: number;
  /** The dealer price list wins; rippa.group prices the parts the list does not have. */
  priceFrom: 'price list' | 'rippa.group';
  /** What rippa.group asks, for comparison; null for a part only the price list has. Texts show `price`. */
  rippaPrice: number | null;
  /** Stock on rippa.group; null for a part only the price list has. */
  inStock: boolean | null;
  /** Latin model names the part fits, e.g. ['R13', 'R15']. */
  fits: string[];
}

/** The day the prices were last copied. */
export const partsAsOf: string = data.asOf;
export const partsSource: string = data.source;
export const parts = data.parts as Part[];

/** One part by article number, rippa.group page name or exact name. Stops the build when it is gone. */
export const part = (id: string) => {
  const found = parts.filter((p) => p.sku === id || p.slug === id || p.name === id);
  if (found.length !== 1) throw new Error(`${found.length} parts match "${id}": use a page name or an exact name from parts.json.`);
  return found[0];
};

/** Parts that fit a model, by its Latin name: partsFor('R15'). */
export const partsFor = (model: string) => parts.filter((p) => p.fits.includes(model));
