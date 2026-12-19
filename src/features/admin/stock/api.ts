import { apiRequest } from '@/lib/api/request';
import { inventoryPageSchema, movementPageSchema, stockResultSchema } from './schemas';
import { STOCK_PAGE_SIZE } from './query';
import type { StockChangeBody } from './stock-form';

const ADMIN_API = '/admin';

export function listInventory(options: { page: number; lowOnly: boolean; signal: AbortSignal }) {
  return apiRequest(`${ADMIN_API}/inventory`, inventoryPageSchema, {
    query: {
      page: options.page,
      pageSize: STOCK_PAGE_SIZE,
      lowStock: options.lowOnly ? 'true' : 'false',
    },
    signal: options.signal,
  });
}

export function changeStock(variantId: string, body: StockChangeBody) {
  return apiRequest(`${ADMIN_API}/variants/${variantId}/stock`, stockResultSchema, {
    method: 'POST',
    body,
  });
}

export function listMovements(variantId: string, options: { page: number; signal: AbortSignal }) {
  return apiRequest(`${ADMIN_API}/variants/${variantId}/stock-movements`, movementPageSchema, {
    query: { page: options.page, pageSize: STOCK_PAGE_SIZE },
    signal: options.signal,
  });
}
