import { describe, expect, it } from 'vitest';
import { CLAIM_LIMIT, createCall, createTextPost } from './drafts';

const now = new Date(2030, 0, 10, 15).getTime();
const draft = {
  claim: ' It rains ',
  reasoning: '',
  topic: 'sports' as const,
  settlesOn: '2030-01-10',
};

describe('createCall', () => {
  it('creates an open call with tidy text, and allows today as the settle date', () => {
    const result = createCall(draft, 'a', now);
    expect(result).toMatchObject({ ok: true, post: { claim: 'It rains', outcome: null, authorId: 'a' } });
  });

  it.each([
    ['an empty claim', { claim: '  ' }],
    ['a claim over the limit', { claim: 'x'.repeat(CLAIM_LIMIT + 1) }],
    ['a missing topic', { topic: null }],
    ['a missing date', { settlesOn: '' }],
    ['a past date', { settlesOn: '2030-01-09' }],
  ])('rejects %s', (_, change) => {
    expect(createCall({ ...draft, ...change }, 'a', now).ok).toBe(false);
  });
});

describe('createTextPost', () => {
  it('needs text but not a topic', () => {
    expect(createTextPost({ body: 'hi', topic: null }, 'a').ok).toBe(true);
    expect(createTextPost({ body: '\n ', topic: null }, 'a').ok).toBe(false);
  });
});
