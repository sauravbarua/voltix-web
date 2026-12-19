import { useEffect, useSyncExternalStore } from 'react';
import { ApiError } from '@/lib/api/errors';
import { onSessionExpired } from '@/lib/api/request';
import { fetchMe, logout, refreshSession } from './api';
import type { AuthUser } from './schemas';

export type SessionState =
  { status: 'loading' } | { status: 'out' } | { status: 'user'; user: AuthUser };

/**
 * A marker (not a secret) saying "this browser signed in". The tokens are httpOnly cookies the
 * page cannot read, so without it every anonymous visitor would trigger two failing requests.
 */
const HINT_KEY = 'voltix.session';

const LOADING: SessionState = { status: 'loading' };
const OUT: SessionState = { status: 'out' };

let state: SessionState = LOADING;
let started = false;
const listeners = new Set<() => void>();

function publish(next: SessionState): void {
  state = next;
  for (const listener of listeners) listener();
}

function readHint(): boolean {
  try {
    return window.localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeHint(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(HINT_KEY, '1');
    else window.localStorage.removeItem(HINT_KEY);
  } catch {
    // Storage can be blocked; the session still works for this page.
  }
}

const isStatus = (error: unknown, status: number): boolean =>
  error instanceof ApiError && error.status === status;

async function restore(): Promise<void> {
  if (!readHint()) {
    publish(OUT);
    return;
  }
  try {
    publish({ status: 'user', user: (await fetchMe()).user });
    return;
  } catch (error) {
    // A network failure keeps the marker: the visitor may still be signed in.
    if (!isStatus(error, 401)) {
      publish(OUT);
      return;
    }
  }
  try {
    publish({ status: 'user', user: (await refreshSession()).user });
  } catch (error) {
    if (error instanceof ApiError && error.code === 'TOKEN_ROTATED') {
      // Another tab rotated the token a moment ago; the cookies are fresh, ask again.
      try {
        publish({ status: 'user', user: (await fetchMe()).user });
        return;
      } catch {
        // Falls through to the signed-out state.
      }
    }
    if (isStatus(error, 401)) writeHint(false);
    publish(OUT);
  }
}

// Otherwise the login page would still see a signed-in user and send them straight back.
onSessionExpired(() => {
  writeHint(false);
  publish(OUT);
});

/** Loads the session once per page. */
export function ensureSession(): void {
  if (started) return;
  started = true;
  void restore();
}

export function getSession(): SessionState {
  return state;
}

export function setSessionUser(user: AuthUser): void {
  started = true;
  writeHint(true);
  publish({ status: 'user', user });
}

export async function endSession(): Promise<void> {
  await logout();
  writeHint(false);
  publish(OUT);
}

/** For tests only. */
export function resetSession(): void {
  state = LOADING;
  started = false;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession(): SessionState {
  const snapshot = useSyncExternalStore(subscribe, getSession, () => LOADING);
  useEffect(() => {
    ensureSession();
  }, []);
  return snapshot;
}
