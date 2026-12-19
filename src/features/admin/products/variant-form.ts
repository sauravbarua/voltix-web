import { formatInput, readValue, type ValueDef } from './spec-form';
import type { AdminVariant, AttributeValue } from './schemas';

export const MAX_PRICE_CENTS = 10_000_000;
export const MAX_STOCK = 1_000_000;
export const MAX_POSITION = 1000;
export const SKU_MAX = 64;

const SWATCH = /^#[0-9a-fA-F]{6}$/;

/** Only colour-like axes get a swatch field: the API would accept one on any axis. */
export const hasSwatch = (axis: Pick<ValueDef, 'key' | 'label'>): boolean =>
  /couleur|coloris|colou?r/i.test(`${axis.key} ${axis.label}`);

export interface VariantValues {
  sku: string;
  ean: string;
  /** Euros, as typed: "819" or "819,90". */
  price: string;
  compareAt: string;
  stock: string;
  position: string;
  isActive: boolean;
  axes: Record<string, string>;
  swatches: Record<string, string>;
}

export interface VariantBody {
  sku: string;
  ean?: string;
  priceCents: number;
  compareAtPriceCents?: number;
  stock: number;
  isActive: boolean;
  position?: number;
  attributes: Record<string, AttributeValue>;
  swatches: Record<string, string>;
}

export const emptyVariant = (): VariantValues => ({
  sku: '',
  ean: '',
  price: '',
  compareAt: '',
  stock: '0',
  position: '',
  isActive: true,
  axes: {},
  swatches: {},
});

/** "819", "819,9" and "819.90 €" give cents; anything else is null. */
export function euroToCents(text: string): number | null {
  const clean = text.replace(/[\s\u00a0\u202f€]/g, '');
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(clean);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

export function centsToInput(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? String(euros) : `${euros},${String(rest).padStart(2, '0')}`;
}

/** The form values of an existing variant (used by the edit dialog). */
export function variantValuesOf(variant: AdminVariant): VariantValues {
  return {
    sku: variant.sku,
    ean: variant.ean ?? '',
    price: centsToInput(variant.priceCents),
    compareAt:
      variant.compareAtPriceCents === null ? '' : centsToInput(variant.compareAtPriceCents),
    stock: String(variant.stockAvailable),
    position: String(variant.position),
    isActive: variant.isActive,
    axes: Object.fromEntries(
      Object.entries(variant.attributes).map(([key, value]) => [key, formatInput(value)]),
    ),
    swatches: { ...variant.swatches },
  };
}

const WHOLE = /^\d+$/;

export interface ReadVariantOptions {
  /** With several variants, every axis needs a value (the API checks it). */
  requireAxes: boolean;
}

/** The body to send, or the errors to show (keys: sku, ean, price, compareAt, stock, position, axis:<key>, swatch:<key>). */
export function readVariant(
  values: VariantValues,
  axes: readonly ValueDef[],
  options: ReadVariantOptions,
): { body: VariantBody | null; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const sku = values.sku.trim();
  if (!sku) errors.sku = 'Le SKU est obligatoire.';
  else if (sku.length > SKU_MAX) errors.sku = `Le SKU ne peut pas dépasser ${SKU_MAX} caractères.`;

  const ean = values.ean.trim();
  if (ean && !/^(\d{8}|\d{13})$/.test(ean)) errors.ean = 'L’EAN compte 8 ou 13 chiffres.';

  const priceCents = euroToCents(values.price);
  if (priceCents === null) errors.price = 'Saisissez un prix, par exemple 819 ou 819,90.';
  else if (priceCents < 1 || priceCents > MAX_PRICE_CENTS) {
    errors.price = 'Le prix doit être compris entre 0,01 € et 100 000 €.';
  }

  let compareAtPriceCents: number | null = null;
  if (values.compareAt.trim()) {
    compareAtPriceCents = euroToCents(values.compareAt);
    if (compareAtPriceCents === null)
      errors.compareAt = 'Saisissez un prix, par exemple 969 ou 969,90.';
    else if (compareAtPriceCents < 1 || compareAtPriceCents > MAX_PRICE_CENTS) {
      errors.compareAt = 'Le prix barré doit être compris entre 0,01 € et 100 000 €.';
    } else if (priceCents !== null && compareAtPriceCents <= priceCents) {
      errors.compareAt = 'Le prix barré doit être supérieur au prix.';
    }
  }

  const stockText = values.stock.trim();
  const stock = stockText === '' ? 0 : WHOLE.test(stockText) ? Number(stockText) : null;
  if (stock === null || stock > MAX_STOCK)
    errors.stock = 'Le stock est un nombre entier, de 0 à 1 000 000.';

  const positionText = values.position.trim();
  const position =
    positionText === '' ? null : WHOLE.test(positionText) ? Number(positionText) : -1;
  if (position !== null && (position < 0 || position > MAX_POSITION)) {
    errors.position = 'La position est un nombre entier, de 0 à 1 000.';
  }

  const attributes: Record<string, AttributeValue> = {};
  const swatches: Record<string, string> = {};
  for (const axis of axes) {
    const read = readValue(axis, values.axes[axis.key] ?? '');
    if (read === null) {
      if (options.requireAxes) errors[`axis:${axis.key}`] = `Renseignez ${axis.label}.`;
      continue;
    }
    if ('error' in read) {
      errors[`axis:${axis.key}`] = read.error;
      continue;
    }
    attributes[axis.key] = read.value;
    const swatch = (values.swatches[axis.key] ?? '').trim();
    if (hasSwatch(axis) && swatch) {
      if (SWATCH.test(swatch)) swatches[axis.key] = swatch;
      else errors[`swatch:${axis.key}`] = 'Format attendu : #RRGGBB.';
    }
  }

  if (Object.keys(errors).length > 0 || priceCents === null || stock === null)
    return { body: null, errors };

  const body: VariantBody = {
    sku,
    priceCents,
    stock,
    isActive: values.isActive,
    attributes,
    swatches,
  };
  if (ean) body.ean = ean;
  if (compareAtPriceCents !== null) body.compareAtPriceCents = compareAtPriceCents;
  if (position !== null) body.position = position;
  return { body, errors };
}

export interface UpdateVariantBody {
  sku: string;
  /** null clears the EAN. */
  ean: string | null;
  priceCents: number;
  /** null clears the compare-at price. */
  compareAtPriceCents: number | null;
  isActive: boolean;
  position?: number;
  attributes: Record<string, AttributeValue>;
  /** The API wants the swatches together with the attributes. */
  swatches: Record<string, string>;
}

/** The stock is left out: it only changes through the stock route. */
export function toUpdateVariantBody(body: VariantBody): UpdateVariantBody {
  const update: UpdateVariantBody = {
    sku: body.sku,
    ean: body.ean ?? null,
    priceCents: body.priceCents,
    compareAtPriceCents: body.compareAtPriceCents ?? null,
    isActive: body.isActive,
    attributes: body.attributes,
    swatches: body.swatches,
  };
  if (body.position !== undefined) update.position = body.position;
  return update;
}
