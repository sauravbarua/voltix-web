import type { CreateBrandInput, UpdateBrandInput } from './api';

export const NAME_MAX = 100;
export const SLUG_MAX = 120;
export const DESCRIPTION_MAX = 2000;
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface BrandValues {
  name: string;
  slug: string;
  description: string;
}

export type BrandField = 'name' | 'slug' | 'description' | 'logo';
export type BrandErrors = Partial<Record<BrandField, string>>;

/** The same rules as the API, so most mistakes are caught before the request. */
export function validateBrand(values: BrandValues): BrandErrors {
  const errors: BrandErrors = {};
  const name = values.name.trim();
  const slug = values.slug.trim();
  if (!name) errors.name = 'Le nom est obligatoire.';
  else if (name.length > NAME_MAX)
    errors.name = `Le nom ne peut pas dépasser ${NAME_MAX} caractères.`;
  if (slug && (slug.length > SLUG_MAX || !SLUG.test(slug))) {
    errors.slug = 'Utilisez des minuscules, des chiffres et des tirets.';
  }
  if (values.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `La description ne peut pas dépasser ${DESCRIPTION_MAX} caractères.`;
  }
  return errors;
}

/** null when the file can be sent. The API checks the real content again. */
export function checkLogo(file: { size: number; type: string }): string | null {
  if (!LOGO_TYPES.some((type) => type === file.type)) {
    return 'Choisissez une image JPG, PNG, WebP ou AVIF.';
  }
  if (file.size > LOGO_MAX_BYTES) return 'L’image ne peut pas dépasser 2 Mo.';
  return null;
}

export function toCreateBody(values: BrandValues): CreateBrandInput {
  const body: CreateBrandInput = { name: values.name.trim() };
  if (values.slug.trim()) body.slug = values.slug.trim();
  if (values.description.trim()) body.description = values.description.trim();
  return body;
}

/** An empty slug is left out (the brand keeps its own); an empty description clears it. */
export function toUpdateBody(values: BrandValues): UpdateBrandInput {
  const body: UpdateBrandInput = {
    name: values.name.trim(),
    description: values.description.trim() || null,
  };
  if (values.slug.trim()) body.slug = values.slug.trim();
  return body;
}
