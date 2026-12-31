import { describe, expect, it } from 'vitest';
import { buildRecord, isDue, rankRecords } from './record';
import type { CallPost, CallResult, Topic } from './types';

function call(id: string, result: CallResult | null, at = 0, topic: Topic = 'sports'): CallPost {
  return {
    kind: 'call',
    id,
    authorId: 'a',
    createdAt: 0,
    claim: id,
    reasoning: '',
    topic,
    settlesOn: '2030-01-10',
    outcome: result && { result, at },
    agrees: 0,
    doubts: 0,
  };
}

describe('buildRecord', () => {
  it('counts only settled calls by that person', () => {
    const record = buildRecord(
      [
        call('1', 'hit', 1),
        call('2', 'miss', 2, 'cars'),
        call('3', 'hit', 3),
        call('4', null),
        { ...call('5', 'miss', 5), authorId: 'b' },
      ],
      'a',
    );
    expect(record).toMatchObject({ hits: 2, settled: 3 });
    expect(record.accuracy).toBeCloseTo(2 / 3);
    expect(record.openCalls.map((c) => c.id)).toEqual(['4']);
    expect(record.byTopic.cars).toEqual({ hits: 0, settled: 1, accuracy: 0 });
    expect(record.byTopic.finance.accuracy).toBeNull();
  });

  it('has no accuracy, rather than 0%, before anything settles', () => {
    expect(buildRecord([call('1', null)], 'a')).toMatchObject({ accuracy: null, streak: null });
  });

  it('measures the streak by when calls settled, not feed order', () => {
    const record = buildRecord([call('new', 'miss', 9), call('old', 'hit', 1), call('mid', 'miss', 5)], 'a');
    expect(record.streak).toEqual({ result: 'miss', length: 2 });
  });

  it('counts an unbroken record as one streak', () => {
    const record = buildRecord([call('1', 'hit', 1), call('2', 'hit', 2)], 'a');
    expect(record.streak).toEqual({ result: 'hit', length: 2 });
  });
});

describe('rankRecords', () => {
  it('leaves out short records and breaks ties on correct calls', () => {
    const entry = (name: string, hits: number, misses: number) => ({
      name,
      record: buildRecord(
        [
          ...Array.from({ length: hits }, (_, i) => call(`h${i}`, 'hit', i)),
          ...Array.from({ length: misses }, (_, i) => call(`m${i}`, 'miss', i)),
        ],
        'a',
      ),
    });
    const ranked = rankRecords([entry('lucky', 1, 0), entry('short', 4, 1), entry('long', 8, 2)]);
    expect(ranked.map((e) => e.name)).toEqual(['long', 'short']);
  });
});

describe('isDue', () => {
  it('is due from the start of its settle day until it has a result', () => {
    const on = (day: number) => new Date(2030, 0, day, 0, 1).getTime();
    expect(isDue(call('1', null), on(9))).toBe(false);
    expect(isDue(call('1', null), on(10))).toBe(true);
    expect(isDue(call('1', 'hit'), on(11))).toBe(false);
  });
});
