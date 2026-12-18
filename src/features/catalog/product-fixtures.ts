import type { ProductDetail } from './product-schemas';

/** A product with two axes: couleur (noir, bleu) and stockage (128, 256). Bleu 256 does not exist. */
export function makeDetail(overrides: Partial<ProductDetail> = {}): ProductDetail {
  return {
    id: 'p1',
    slug: 'iphone-15',
    name: 'iPhone 15',
    brand: { id: 'b1', name: 'Apple', slug: 'apple', logo: null },
    category: { id: 'c2', name: 'iPhone', slug: 'iphone' },
    breadcrumb: [
      { id: 'c1', name: 'Smartphones', slug: 'smartphones' },
      { id: 'c2', name: 'iPhone', slug: 'iphone' },
    ],
    shortDescription: 'Écran Super Retina XDR 6,1 pouces.',
    description: 'Premier paragraphe.\n\nSecond paragraphe.',
    images: [
      { id: 'i1', publicId: 'voltix/p/i1', alt: 'Vue de face', variantIds: [] },
      { id: 'i2', publicId: 'voltix/p/i2', alt: 'Vue de dos', variantIds: [] },
      { id: 'i3', publicId: 'voltix/p/i3', alt: 'Version bleue', variantIds: ['v3'] },
    ],
    axes: [
      {
        key: 'couleur',
        label: 'Coloris',
        type: 'ENUM',
        unit: null,
        values: [
          { value: 'noir', label: 'Noir', swatchHex: '#1c1c1e' },
          { value: 'bleu', label: 'Bleu', swatchHex: '#3b5b92' },
        ],
      },
      {
        key: 'stockage',
        label: 'Stockage',
        type: 'NUMBER',
        unit: 'Go',
        values: [
          { value: '128', label: '128 Go', swatchHex: null },
          { value: '256', label: '256 Go', swatchHex: null },
        ],
      },
    ],
    variants: [
      {
        id: 'v1',
        sku: 'IP15-N-128',
        ean: null,
        priceCents: 81900,
        compareAtPriceCents: 96900,
        availability: 'IN_STOCK',
        lowStockQuantity: null,
        attributes: { couleur: 'noir', stockage: '128' },
        imageIds: ['i1', 'i2'],
      },
      {
        id: 'v2',
        sku: 'IP15-N-256',
        ean: null,
        priceCents: 91900,
        compareAtPriceCents: null,
        availability: 'OUT_OF_STOCK',
        lowStockQuantity: null,
        attributes: { couleur: 'noir', stockage: '256' },
        imageIds: ['i1', 'i2'],
      },
      {
        id: 'v3',
        sku: 'IP15-B-128',
        ean: null,
        priceCents: 82900,
        compareAtPriceCents: null,
        availability: 'LOW_STOCK',
        lowStockQuantity: 2,
        attributes: { couleur: 'bleu', stockage: '128' },
        imageIds: ['i3'],
      },
    ],
    defaultVariantId: 'v1',
    specGroups: [{ label: 'Écran', items: [{ label: 'Diagonale', value: '6,1', unit: 'pouces' }] }],
    rating: { average: 4.5, count: 10, distribution: { '1': 0, '2': 0, '3': 1, '4': 3, '5': 6 } },
    seo: { title: 'iPhone 15 | Voltix', description: 'Écran Super Retina XDR 6,1 pouces.' },
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}
