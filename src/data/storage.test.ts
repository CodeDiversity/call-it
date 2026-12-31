import { describe, expect, it } from 'vitest';
import { createSeed } from './seed';
import { loadState, saveState } from './storage';

function memoryStore(initial: string | null = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_: string, next: string) => void (value = next) };
}

describe('storage', () => {
  it('round-trips the app state', () => {
    const store = memoryStore();
    const state = createSeed();
    expect(saveState(state, store)).toBe(true);
    expect(loadState(store)).toEqual(state);
  });

  it.each([null, 'not json', 'null', '{}', '{"version":0,"state":{}}', '{"version":1,"state":{}}'])(
    'ignores unusable data: %s',
    (raw) => expect(loadState(memoryStore(raw))).toBeNull(),
  );

  it('reports a refused write instead of throwing', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveState(createSeed(), full)).toBe(false);
  });
});

describe('seed', () => {
  it('has unique ids and known authors', () => {
    const { posts, users } = createSeed();
    expect(new Set(posts.map((p) => p.id)).size).toBe(posts.length);
    const ids = new Set(users.map((u) => u.id));
    expect(posts.every((p) => ids.has(p.authorId))).toBe(true);
  });
});
