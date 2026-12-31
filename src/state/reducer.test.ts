import { describe, expect, it } from 'vitest';
import { createSeed } from '../data/seed';
import { isCall } from '../domain/types';
import { reducer } from './reducer';

const seed = createSeed();
const openCall = (own: boolean) =>
  seed.posts.filter(isCall).find((c) => !c.outcome && (c.authorId === seed.viewerId) === own)!;
const find = (state: typeof seed, id: string) => state.posts.filter(isCall).find((c) => c.id === id)!;

describe('settling a call', () => {
  it('records a result once and never changes it', () => {
    const { id } = openCall(true);
    const settled = reducer(seed, { type: 'callSettled', postId: id, result: 'miss', at: 1 });
    expect(find(settled, id).outcome).toEqual({ result: 'miss', at: 1 });
    const again = reducer(settled, { type: 'callSettled', postId: id, result: 'hit', at: 2 });
    expect(find(again, id).outcome).toEqual({ result: 'miss', at: 1 });
  });

  it('ignores calls made by someone else', () => {
    const { id } = openCall(false);
    const next = reducer(seed, { type: 'callSettled', postId: id, result: 'hit', at: 1 });
    expect(find(next, id).outcome).toBeNull();
  });
});

describe('taking a side', () => {
  it('sets, switches and clears', () => {
    const start = { ...seed, sides: {} };
    const { id } = openCall(false);
    const agree = reducer(start, { type: 'sideToggled', postId: id, side: 'agree' });
    expect(agree.sides).toEqual({ [id]: 'agree' });
    const doubt = reducer(agree, { type: 'sideToggled', postId: id, side: 'doubt' });
    expect(doubt.sides).toEqual({ [id]: 'doubt' });
    expect(reducer(doubt, { type: 'sideToggled', postId: id, side: 'doubt' }).sides).toEqual({});
  });

  it('is closed on your own calls and on settled ones', () => {
    const settled = seed.posts.filter(isCall).find((c) => c.outcome && c.authorId !== seed.viewerId)!;
    for (const { id } of [openCall(true), settled]) {
      expect(reducer(seed, { type: 'sideToggled', postId: id, side: 'agree' })).toBe(seed);
    }
  });
});
