import { useSyncExternalStore } from 'react';

import {
  MAX_COMPARE,
  parseSelection,
  toggleItem,
  type CompareItem,
  type ToggleResult,
} from './selection';

/** The products picked for comparison. Kept in this browser only: the API stores nothing. */
const KEY = 'voltix.compare';
const EMPTY: readonly CompareItem[] = [];

let cache: readonly CompareItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function load(): void {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const items = parseSelection(window.localStorage.getItem(KEY));
    cache = items.length > 0 ? items : EMPTY;
  } catch {
    cache = EMPTY;
  }
}

function save(items: readonly CompareItem[]): void {
  loaded = true;
  cache = items.length > 0 ? items : EMPTY;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage can be blocked; the selection still works for this page.
  }
  notify();
}

export function getCompareSelection(): readonly CompareItem[] {
  load();
  return cache;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== KEY) return;
    cache = parseSelection(event.newValue);
    loaded = true;
    notify();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useCompareSelection(): readonly CompareItem[] {
  return useSyncExternalStore(subscribe, getCompareSelection, () => EMPTY);
}

/** False while the page is rendered on the server and during hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

export function toggleCompare(item: CompareItem): ToggleResult {
  const { list, result } = toggleItem(getCompareSelection(), item);
  if (result !== 'full') save(list);
  return result;
}

export function removeCompare(slug: string): void {
  save(getCompareSelection().filter((item) => item.slug !== slug));
}

export function clearCompare(): void {
  save(EMPTY);
}

export function replaceCompare(items: readonly CompareItem[]): void {
  save(items.slice(0, MAX_COMPARE));
}
