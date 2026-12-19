import type { AdminBrand } from './schemas';

const fold = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The search only narrows the list that is already loaded. */
export function filterBrands(brands: readonly AdminBrand[], query: string): AdminBrand[] {
  const needle = fold(query.trim());
  if (!needle) return [...brands];
  return brands.filter((brand) => fold(brand.name).includes(needle));
}

/** Replaces the brand with the same id, or adds it, and keeps the list sorted by name. */
export function upsertBrand(brands: readonly AdminBrand[], brand: AdminBrand): AdminBrand[] {
  const others = brands.filter((item) => item.id !== brand.id);
  return [...others, brand].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
