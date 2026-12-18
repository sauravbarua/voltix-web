import { routes } from '@/lib/routes';

export interface NavLink {
  href: string;
  label: string;
  highlight?: boolean;
}

/** Links shown next to the category menu. Phase 3 adds the categories from the API. */
export const primaryNavLinks: readonly NavLink[] = [
  { href: routes.brands, label: 'Marques' },
  { href: routes.onSale, label: 'Promotions', highlight: true },
];
