export const ADMIN_PRODUCTS_PATH = '/admin/produits';
export const ADMIN_NEW_PRODUCT_PATH = '/admin/produits/nouveau';

export const adminProductPath = (id: string): string =>
  `${ADMIN_PRODUCTS_PATH}/${encodeURIComponent(id)}`;

/** Public product page. Check it against src/lib/routes.ts (see "UNVERIFIED"). */
export const storefrontProductPath = (slug: string): string =>
  `/produits/${encodeURIComponent(slug)}`;
