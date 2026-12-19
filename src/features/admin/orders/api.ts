import { apiRequest } from '@/lib/api/request';

import type { AdminOrdersParams } from './query';
import {
  adminOrderPageSchema,
  adminOrderSchema,
  type AdminOrder,
  type AdminOrderPage,
} from './schemas';

// All calls run in the browser, through the same-origin proxy (base URL '').
export function fetchAdminOrders(
  params: AdminOrdersParams,
  signal?: AbortSignal,
): Promise<AdminOrderPage> {
  const query: Record<string, string> = {
    page: String(params.page),
    pageSize: String(params.pageSize),
  };
  if (params.status) query.status = params.status;
  if (params.search) query.search = params.search;
  return apiRequest('/admin/orders', adminOrderPageSchema, {
    baseUrl: '',
    query,
    ...(signal ? { signal } : {}),
  });
}

export function fetchAdminOrder(id: string, signal?: AbortSignal): Promise<AdminOrder> {
  return apiRequest(`/admin/orders/${encodeURIComponent(id)}`, adminOrderSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export interface ShipInput {
  carrier?: string;
  trackingNumber?: string;
}

/** Both fields are optional free text; a field left out is not sent. */
export function shipOrder(id: string, input: ShipInput): Promise<AdminOrder> {
  return apiRequest(`/admin/orders/${encodeURIComponent(id)}/ship`, adminOrderSchema, {
    method: 'POST',
    baseUrl: '',
    body: input,
  });
}

export function deliverOrder(id: string): Promise<AdminOrder> {
  return apiRequest(`/admin/orders/${encodeURIComponent(id)}/deliver`, adminOrderSchema, {
    method: 'POST',
    baseUrl: '',
  });
}
