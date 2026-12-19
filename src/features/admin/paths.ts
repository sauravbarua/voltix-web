import { routes } from '@/lib/routes';

export const ADMIN_ORDERS_PATH = `${routes.admin}/commandes`;

export const adminOrderPath = (id: string): string =>
  `${ADMIN_ORDERS_PATH}/${encodeURIComponent(id)}`;

/** The sidebar entries, in the order of the design. Pages of later phases answer 404 until they exist. */
export const ADMIN_NAV = [
  { key: 'dashboard', label: 'Tableau de bord', href: routes.admin },
  { key: 'products', label: 'Produits', href: `${routes.admin}/produits` },
  { key: 'categories', label: 'Catégories', href: `${routes.admin}/categories` },
  { key: 'brands', label: 'Marques', href: `${routes.admin}/marques` },
  { key: 'stock', label: 'Stock', href: `${routes.admin}/stock` },
  { key: 'orders', label: 'Commandes', href: ADMIN_ORDERS_PATH },
  { key: 'reviews', label: 'Avis', href: `${routes.admin}/avis` },
] as const;

/** The dashboard is only current on its own path; the others also cover their sub-pages. */
export function isCurrentAdminPath(pathname: string, href: string): boolean {
  if (href === routes.admin) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
