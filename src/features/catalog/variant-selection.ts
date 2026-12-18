import type { ProductDetail } from './product-schemas';

/** The chosen value of every axis, for example { couleur: 'noir', stockage: '128' }. */
export type Selection = Readonly<Record<string, string>>;
export type Variant = ProductDetail['variants'][number];
export type ProductImage = ProductDetail['images'][number];
export type ValueState = 'available' | 'unavailable';

export function defaultVariant(detail: ProductDetail): Variant | null {
  return (
    detail.variants.find((v) => v.id === detail.defaultVariantId) ?? detail.variants[0] ?? null
  );
}

function pickAxes(detail: ProductDetail, attributes: Readonly<Record<string, string>>): Selection {
  return Object.fromEntries(detail.axes.map((axis) => [axis.key, attributes[axis.key] ?? '']));
}

export function initialSelection(detail: ProductDetail): Selection {
  return pickAxes(detail, defaultVariant(detail)?.attributes ?? {});
}

export function findVariant(detail: ProductDetail, selection: Selection): Variant | null {
  return (
    detail.variants.find((variant) =>
      detail.axes.every((axis) => variant.attributes[axis.key] === selection[axis.key]),
    ) ?? null
  );
}

/** "unavailable" when the combination does not exist or is out of stock. It stays selectable. */
export function valueState(
  detail: ProductDetail,
  selection: Selection,
  axisKey: string,
  value: string,
): ValueState {
  const variant = findVariant(detail, { ...selection, [axisKey]: value });
  return variant !== null && variant.availability !== 'OUT_OF_STOCK' ? 'available' : 'unavailable';
}

/** Picks a value; when the combination does not exist, jumps to the nearest variant that has it. */
export function selectValue(
  detail: ProductDetail,
  selection: Selection,
  axisKey: string,
  value: string,
): Selection {
  const direct = { ...selection, [axisKey]: value };
  if (findVariant(detail, direct) !== null) return direct;
  const candidates = detail.variants.filter((variant) => variant.attributes[axisKey] === value);
  const pick = candidates.find((v) => v.availability !== 'OUT_OF_STOCK') ?? candidates[0];
  return pick ? pickAxes(detail, pick.attributes) : selection;
}

/** The images of a variant, or all of them when it has none of its own. */
export function variantImages(detail: ProductDetail, variant: Variant | null): ProductImage[] {
  if (variant === null || variant.imageIds.length === 0) return detail.images;
  const byId = new Map(detail.images.map((image) => [image.id, image]));
  const own = variant.imageIds.flatMap((id) => {
    const image = byId.get(id);
    return image ? [image] : [];
  });
  return own.length > 0 ? own : detail.images;
}
