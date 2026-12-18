import { cartSchema, type Cart } from '@/features/cart/schemas';
import { apiRequest } from '@/lib/api/request';

import {
  addressListSchema,
  addressSchema,
  checkoutResultSchema,
  type Address,
  type CheckoutResult,
} from './schemas';
import type { AddressBody } from './validation';

// All calls run in the browser, through the same-origin proxy (base URL '').
export function fetchCheckoutCart(signal?: AbortSignal): Promise<Cart> {
  return apiRequest('/cart', cartSchema, { baseUrl: '', ...(signal ? { signal } : {}) });
}

export async function fetchAddresses(signal?: AbortSignal): Promise<Address[]> {
  const result = await apiRequest('/me/addresses', addressListSchema, {
    baseUrl: '',
    ...(signal ? { signal } : {}),
  });
  return result.items;
}

export function createAddress(body: AddressBody): Promise<Address> {
  return apiRequest('/me/addresses', addressSchema, { method: 'POST', baseUrl: '', body });
}

export function placeOrder(
  shippingAddressId: string,
  idempotencyKey: string,
): Promise<CheckoutResult> {
  return apiRequest('/checkout', checkoutResultSchema, {
    method: 'POST',
    baseUrl: '',
    body: { shippingAddressId },
    headers: { 'Idempotency-Key': idempotencyKey },
  });
}
