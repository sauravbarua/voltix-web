import type { CategoryOption, ProductStatus } from './schemas';

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export const formatPrice = (cents: number): string => euro.format(cents / 100);

export const STATUS_LABEL: Record<ProductStatus, string> = {
  ACTIVE: 'Actif',
  DRAFT: 'Brouillon',
  ARCHIVED: 'Archivé',
};

/** Full class names, so Tailwind can see them. */
export const STATUS_TONE: Record<ProductStatus, { badge: string; dot: string }> = {
  ACTIVE: { badge: 'bg-ok-bg text-ok-ink', dot: 'bg-ok-dot' },
  DRAFT: { badge: 'bg-warn-bg text-warn-ink', dot: 'bg-warn-dot' },
  ARCHIVED: { badge: 'bg-soft text-neutral-ink', dot: 'bg-neutral-dot' },
};

export function variantCountLabel(count: number): string {
  if (count === 0) return 'Aucune variante';
  return count === 1 ? '1 variante' : `${count} variantes`;
}

export function productCountLabel(total: number): string {
  if (total === 0) return 'Aucun produit';
  return total === 1 ? '1 produit' : `${total} produits`;
}

export interface CategoryChoice {
  id: string;
  label: string;
}

/** Products belong to final categories only, so the filter lists those, as "Parent › Child". */
export function leafCategoryOptions(categories: readonly CategoryOption[]): CategoryChoice[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const parentIds = new Set(categories.map((category) => category.parentId));
  const labelOf = (category: CategoryOption): string => {
    const names = [category.name];
    let current = category;
    for (let depth = 0; depth < 5; depth += 1) {
      const parent = current.parentId === null ? undefined : byId.get(current.parentId);
      if (parent === undefined) break;
      names.unshift(parent.name);
      current = parent;
    }
    return names.join(' › ');
  };
  return categories
    .filter((category) => !parentIds.has(category.id))
    .map((category) => ({ id: category.id, label: labelOf(category) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));
}
