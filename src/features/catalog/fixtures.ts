import type { ProductCardData } from '@/features/catalog/schemas';

/** A product card as the API sends it. Only tests import this. */
export function makeProduct(overrides: Partial<ProductCardData> = {}): ProductCardData {
  return {
    id: '7ba03085-55d2-420a-b9dc-9bb99736bb8f',
    slug: 'lg-ultragear-27gr95qe',
    name: 'LG UltraGear 27GR95QE',
    brand: { id: '3a95edab-e8c9-4aeb-a2b8-9503541c09c5', name: 'LG', slug: 'lg' },
    image: { publicId: 'voltix/products/7ba03085/image-1', alt: 'LG UltraGear 27GR95QE' },
    priceFromCents: 69900,
    compareAtFromCents: 99900,
    hasMultiplePrices: false,
    rating: { average: null, count: 0 },
    availability: 'IN_STOCK',
    lowStockQuantity: null,
    keySpecs: [{ label: 'Résolution', value: 'WQHD' }],
    badges: ['SALE'],
    ...overrides,
  };
}
