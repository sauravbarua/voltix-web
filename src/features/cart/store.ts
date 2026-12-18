import { useEffect, useSyncExternalStore } from 'react';
import { useSession } from '@/features/auth/session';
import { ApiError } from '@/lib/api/errors';
import { addToCart, getCart, removeFromCart, setLineQuantity } from './api';
import type { Cart } from './schemas';

export interface CartState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  cart: Cart | null;
  /** True while a change is on its way: the buttons wait. */
  busy: boolean;
}

/**
 * A marker (not a secret) saying "this browser has put something in a cart". The guest cart
 * cookie is httpOnly, so without it every anonymous visitor would call GET /cart on each page.
 */
const HINT_KEY = 'voltix.cart';

const IDLE: CartState = { status: 'idle', cart: null, busy: false };

let state: CartState = IDLE;
let syncedKey: string | undefined;
const listeners = new Set<() => void>();

function publish(patch: Partial<CartState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function readHint(): boolean {
  try {
    return window.localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeHint(): void {
  try {
    window.localStorage.setItem(HINT_KEY, '1');
  } catch {
    // Storage can be blocked; the cart still works for this page.
  }
}

export function getCartState(): CartState {
  return state;
}

export async function loadCart(): Promise<void> {
  publish({ status: state.cart === null ? 'loading' : state.status });
  try {
    publish({ status: 'ready', cart: await getCart() });
  } catch {
    publish({ status: 'error' });
  }
}

export const retryCart = loadCart;

/** Loads the cart once per visitor: again when somebody signs in or out (the API merges carts). */
export function syncCart(userId: string | null): void {
  const key = userId ?? 'guest';
  if (key === syncedKey) return;
  const first = syncedKey === undefined;
  syncedKey = key;
  if (!first) publish({ cart: null, status: 'idle' });
  if (userId === null && !readHint()) {
    publish({ status: 'ready', cart: null });
    return;
  }
  void loadCart();
}

async function mutate(run: () => Promise<Cart>): Promise<void> {
  publish({ busy: true });
  try {
    const cart = await run();
    writeHint();
    publish({ status: 'ready', cart, busy: false });
  } catch (error) {
    publish({ busy: false });
    // A stock or availability conflict means the cart on screen is out of date.
    if (error instanceof ApiError && error.status === 409) void loadCart();
    throw error;
  }
}

export const addItem = (variantId: string, quantity: number) =>
  mutate(() => addToCart(variantId, quantity));

export const changeQuantity = (lineId: string, quantity: number) =>
  mutate(() => setLineQuantity(lineId, quantity));

export const removeLine = (lineId: string) => mutate(() => removeFromCart(lineId));

/** For tests only. */
export function resetCart(): void {
  state = IDLE;
  syncedKey = undefined;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCart(): CartState {
  const session = useSession();
  const snapshot = useSyncExternalStore(subscribe, getCartState, () => IDLE);
  const waiting = session.status === 'loading';
  const userId = session.status === 'user' ? session.user.id : null;

  useEffect(() => {
    if (!waiting) syncCart(userId);
  }, [waiting, userId]);

  return snapshot;
}
