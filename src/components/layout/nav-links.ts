import type { NavCategory } from '@/features/catalog/nav';
import { categoryPath } from '@/features/catalog/paths';
import { routes } from '@/lib/routes';

export interface NavLink {
  href: string;
  label: string;
  highlight?: boolean;
}

/** Links shown after the categories. */
export const primaryNavLinks: readonly NavLink[] = [
  { href: routes.brands, label: 'Marques' },
  { href: routes.onSale, label: 'Promotions', highlight: true },
];

/** One link per top-level category, in the API's order. */
export function categoryNavLinks(categories: readonly NavCategory[]): NavLink[] {
  return categories.map((category) => ({
    href: categoryPath(category.slug),
    label: category.name,
  }));
}
