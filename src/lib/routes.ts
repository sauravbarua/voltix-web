/** Public paths of the storefront. Pages that do not exist yet answer with the 404 page. */
export const routes = {
  home: '/',
  search: '/recherche',
  onSale: '/recherche?onSale=true',
  brands: '/marques',
  login: '/connexion',
  register: '/inscription',
  orders: '/compte/commandes',
  terms: '/cgv',
  privacy: '/confidentialite',
  legalNotice: '/mentions-legales',
  demo: '/demo',
} as const;
