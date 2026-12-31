import type { AppState } from '../domain/types';

/**
 * The only place that knows where data lives. A backend would replace this file.
 * Raise VERSION when AppState changes shape: older saves are then ignored and
 * the app starts from the seed data, until there is a migration worth writing.
 */
const VERSION = 1;
export const STORAGE_KEY = 'call-it';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function parseState(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as { version?: number; state?: AppState } | null;
    const state = saved?.state;
    const usable =
      saved?.version === VERSION &&
      Array.isArray(state?.users) &&
      Array.isArray(state.posts) &&
      Array.isArray(state.likedPostIds) &&
      typeof state.sides === 'object' &&
      state.sides !== null &&
      state.users.some((user) => user.id === state.viewerId);
    return usable ? state! : null;
  } catch {
    return null;
  }
}

export function loadState(store: Store = localStorage): AppState | null {
  try {
    return parseState(store.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses the write, for example when storage is full. */
export function saveState(state: AppState, store: Store = localStorage): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, state }));
    return true;
  } catch {
    return false;
  }
}
