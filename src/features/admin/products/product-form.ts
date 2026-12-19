import type { AdminProduct, AttributeValue } from './schemas';
import type { VariantBody } from './variant-form';

export const NAME_MAX = 200;
export const SLUG_MAX = 120;
export const SHORT_MAX = 300;
export const DESCRIPTION_MAX = 10_000;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ProductValues {
  name: string;
  brandId: string;
  categoryId: string;
  slug: string;
  shortDescription: string;
  description: string;
}

export type ProductErrors = Partial<Record<keyof ProductValues, string>>;

export const EMPTY_PRODUCT: ProductValues = {
  name: '',
  brandId: '',
  categoryId: '',
  slug: '',
  shortDescription: '',
  description: '',
};

export const productValuesOf = (product: AdminProduct): ProductValues => ({
  name: product.name,
  brandId: product.brand.id,
  categoryId: product.category.id,
  slug: product.slug,
  shortDescription: product.shortDescription,
  description: product.description,
});

/** The same rules as the API; both descriptions are required there. */
export function validateProduct(values: ProductValues, creating: boolean): ProductErrors {
  const errors: ProductErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Saisissez le nom du produit.';
  else if (name.length > NAME_MAX)
    errors.name = `Le nom ne peut pas dépasser ${NAME_MAX} caractères.`;
  if (!values.brandId) errors.brandId = 'Choisissez une marque.';
  if (creating && !values.categoryId) errors.categoryId = 'Choisissez une catégorie.';
  const slug = values.slug.trim();
  if (slug && (slug.length > SLUG_MAX || !SLUG.test(slug))) {
    errors.slug = 'Utilisez des minuscules, des chiffres et des tirets.';
  }
  const short = values.shortDescription.trim();
  if (!short) errors.shortDescription = 'Saisissez une description courte.';
  else if (short.length > SHORT_MAX) {
    errors.shortDescription = `La description courte ne peut pas dépasser ${SHORT_MAX} caractères.`;
  }
  const description = values.description.trim();
  if (!description) errors.description = 'Saisissez une description.';
  else if (description.length > DESCRIPTION_MAX) {
    errors.description = `La description ne peut pas dépasser ${DESCRIPTION_MAX} caractères.`;
  }
  return errors;
}

export interface CreateProductBody {
  brandId: string;
  categoryId: string;
  name: string;
  slug?: string;
  shortDescription: string;
  description: string;
  specs: Record<string, AttributeValue>;
  variants: VariantBody[];
}

export function toCreateProductBody(
  values: ProductValues,
  specs: Record<string, AttributeValue>,
  variant: VariantBody,
): CreateProductBody {
  const body: CreateProductBody = {
    brandId: values.brandId,
    categoryId: values.categoryId,
    name: values.name.trim(),
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    specs,
    variants: [variant],
  };
  const slug = values.slug.trim();
  if (slug) body.slug = slug;
  return body;
}

export interface UpdateProductBody {
  name: string;
  brandId: string;
  shortDescription: string;
  description: string;
  slug?: string;
  specs?: Record<string, AttributeValue>;
}

/**
 * The slug is sent only when it changed. `specs` replaces the whole set on the API side,
 * so pass null when the definitions did not load: the specs are then left alone.
 */
export function toUpdateProductBody(
  values: ProductValues,
  savedSlug: string,
  specs: Record<string, AttributeValue> | null,
): UpdateProductBody {
  const body: UpdateProductBody = {
    name: values.name.trim(),
    brandId: values.brandId,
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
  };
  const slug = values.slug.trim();
  if (slug && slug !== savedSlug) body.slug = slug;
  if (specs !== null) body.specs = specs;
  return body;
}
