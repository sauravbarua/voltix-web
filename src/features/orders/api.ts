import { apiRequest } from '@/lib/api/request';

import { orderPageSchema, orderSchema, type Order, type OrderPage } from './schemas';

export const ORDERS_PAGE_SIZE = 10;

// All calls run in the browser, through the same-origin proxy (base URL '').
export function fetchOrders(page: number, signal?: AbortSignal): Promise<OrderPage> {
  return apiRequest('/orders', orderPageSchema, {
    baseUrl: '',
    query: { page: String(page), pageSize: String(ORDERS_PAGE_SIZE) },
    ...(signal ? { signal } : {}),
  });
}

export function fetchOrder(id: string, signal?: AbortSignal): Promise<Order> {
  return apiRequest(`/orders/${encodeURIComponent(id)}`, orderSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
}

export function cancelOrder(id: string): Promise<Order> {
  return apiRequest(`/orders/${encodeURIComponent(id)}/cancel`, orderSchema, {
    method: 'POST',
    baseUrl: '',
  });
}
