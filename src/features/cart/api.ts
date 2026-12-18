import { apiRequest } from '@/lib/api/request';
import { cartSchema } from './schemas';

/* Browser calls through the same-origin proxy. The guest cart lives in an httpOnly cookie. */

export const getCart = () => apiRequest('/cart', cartSchema, { cache: 'no-store' });

export const addToCart = (variantId: string, quantity: number) =>
  apiRequest('/cart/items', cartSchema, { method: 'POST', body: { variantId, quantity } });

export const setLineQuantity = (lineId: string, quantity: number) =>
  apiRequest(`/cart/items/${encodeURIComponent(lineId)}`, cartSchema, {
    method: 'PATCH',
    body: { quantity },
  });

export const removeFromCart = (lineId: string) =>
  apiRequest(`/cart/items/${encodeURIComponent(lineId)}`, cartSchema, { method: 'DELETE' });
