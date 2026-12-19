import { ORDER_STATUSES, type OrderStatus } from '@/features/orders/schemas';
import { normalizeQuery } from '@/features/search/query';

import { ADMIN_ORDERS_PATH } from '../paths';

export const PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

export interface AdminOrdersParams {
  page: number;
  pageSize: number;
  status: OrderStatus | null;
  /** Matches the order number or the customer's e-mail. */
  search: string | null;
}

export const DEFAULT_PARAMS: AdminOrdersParams = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  status: null,
  search: null,
};

export const STATUS_FILTERS: readonly { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Tous' },
  { value: 'PENDING_PAYMENT', label: 'En attente de paiement' },
  { value: 'PAID', label: 'Payée' },
  { value: 'SHIPPED', label: 'Expédiée' },
  { value: 'DELIVERED', label: 'Livrée' },
  { value: 'CANCELLED', label: 'Annulée' },
  { value: 'EXPIRED', label: 'Expirée' },
];

type RawParams = Record<string, string | string[] | undefined>;

function first(raw: RawParams, key: string): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

export function statusFromValue(value: string): OrderStatus | null {
  return ORDER_STATUSES.find((status) => status === value) ?? null;
}

/** The URL is the state of the list; anything unexpected falls back to the default. */
export function parseAdminOrdersParams(raw: RawParams): AdminOrdersParams {
  const page = Number(first(raw, 'page'));
  const size = Number(first(raw, 'pageSize'));
  return {
    page: Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1,
    pageSize: PAGE_SIZES.find((value) => value === size) ?? DEFAULT_PAGE_SIZE,
    status: statusFromValue(first(raw, 'status') ?? ''),
    search: normalizeQuery(first(raw, 'search')),
  };
}

/** A link to the same list with some parameters changed. A change goes back to page 1. */
export function adminOrdersHref(
  params: AdminOrdersParams,
  patch: Partial<AdminOrdersParams> = {},
): string {
  const next: AdminOrdersParams = { ...params, ...patch };
  if (!('page' in patch)) next.page = 1;
  const search = new URLSearchParams();
  if (next.search) search.set('search', next.search);
  if (next.status) search.set('status', next.status);
  if (next.pageSize !== DEFAULT_PAGE_SIZE) search.set('pageSize', String(next.pageSize));
  if (next.page > 1) search.set('page', String(next.page));
  const query = search.toString();
  return query ? `${ADMIN_ORDERS_PATH}?${query}` : ADMIN_ORDERS_PATH;
}

export const hasFilters = (params: AdminOrdersParams): boolean =>
  params.status !== null || params.search !== null;
