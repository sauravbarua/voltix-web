/** Public URLs of the catalog pages (built in Phase 3). */
export const CATALOG_PATH = '/recherche';
export const BRANDS_PATH = '/marques';
export const NEW_ARRIVALS_PATH = '/recherche?sort=newest';
export const DEALS_PATH = '/recherche?onSale=true';
export const TOP_RATED_PATH = '/recherche?sort=rating_desc';

export const productPath = (slug: string): string => `/produits/${encodeURIComponent(slug)}`;
export const categoryPath = (slug: string): string => `/categories/${encodeURIComponent(slug)}`;
export const brandPath = (slug: string): string => `/marques/${encodeURIComponent(slug)}`;
