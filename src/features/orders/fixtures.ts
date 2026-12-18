import type { Order, OrderItem } from './schemas';

export function makeOrderItem(overrides: Partial<OrderItem> = {}): OrderItem {
  return {
    id: 'i1',
    productName: 'Casque sans fil WH-1000XM5',
    productSlug: 'casque-wh-1000xm5',
    variantLabel: 'Coloris : Noir',
    sku: 'WH-1000XM5-BLK',
    image: null,
    unitPriceCents: 32999,
    quantity: 1,
    lineTotalCents: 32999,
    canReview: false,
    ...overrides,
  };
}

export function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'o1',
    number: 'VX-2026-004218',
    status: 'PAID',
    createdAt: '2026-12-12T08:14:00.000Z',
    expiresAt: null,
    paidAt: '2026-12-12T08:16:00.000Z',
    items: [makeOrderItem()],
    subtotalCents: 32999,
    shippingCents: 0,
    vatIncludedCents: 5500,
    totalCents: 32999,
    shippingAddress: {
      firstName: 'Camille',
      lastName: 'Martin',
      line1: '14 rue des Lilas',
      line2: null,
      postalCode: '75011',
      city: 'Paris',
      country: 'FR',
      phone: '+33612345678',
    },
    timeline: [
      { status: 'PENDING_PAYMENT', at: '2026-12-12T08:14:00.000Z' },
      { status: 'PAID', at: '2026-12-12T08:16:00.000Z' },
    ],
    tracking: null,
    canCancel: false,
    ...overrides,
  };
}
