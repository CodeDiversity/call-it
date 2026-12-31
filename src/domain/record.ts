import { dayKey } from './dates';
import { isCall, TOPICS, type CallPost, type CallResult, type Post, type Topic } from './types';

export interface Tally {
  hits: number;
  settled: number;
  /** From 0 to 1, or null until something has settled. */
  accuracy: number | null;
}

export interface TrackRecord extends Tally {
  /** Settled calls, oldest result first. */
  settledCalls: CallPost[];
  /** Calls still waiting on a result, soonest first. */
  openCalls: CallPost[];
  /** The current run of identical results. */
  streak: { result: CallResult; length: number } | null;
  byTopic: Record<Topic, Tally>;
}

/** Settled calls needed before someone is ranked, so 1 for 1 can't top the list. */
export const MIN_SETTLED_TO_RANK = 5;

function tally(settled: CallPost[]): Tally {
  const hits = settled.filter((call) => call.outcome?.result === 'hit').length;
  return {
    hits,
    settled: settled.length,
    accuracy: settled.length ? hits / settled.length : null,
  };
}

function currentStreak(settled: CallPost[]): TrackRecord['streak'] {
  const result = settled.at(-1)?.outcome?.result;
  if (!result) return null;
  const lastOther = settled.findLastIndex((call) => call.outcome?.result !== result);
  return { result, length: settled.length - 1 - lastOther };
}

export function buildRecord(posts: Post[], userId: string): TrackRecord {
  const calls = posts.filter(isCall).filter((call) => call.authorId === userId);
  const settledCalls = calls
    .filter((call) => call.outcome)
    .sort((a, b) => a.outcome!.at - b.outcome!.at);
  const byTopic = Object.fromEntries(
    TOPICS.map((topic) => [topic, tally(settledCalls.filter((c) => c.topic === topic))]),
  ) as Record<Topic, Tally>;

  return {
    ...tally(settledCalls),
    settledCalls,
    openCalls: calls
      .filter((call) => !call.outcome)
      .sort((a, b) => a.settlesOn.localeCompare(b.settlesOn)),
    streak: currentStreak(settledCalls),
    byTopic,
  };
}

/** Best accuracy first; more correct calls break a tie. */
export function rankRecords<T extends { record: TrackRecord }>(entries: T[]): T[] {
  return entries
    .filter(({ record }) => record.settled >= MIN_SETTLED_TO_RANK)
    .sort(
      (a, b) =>
        (b.record.accuracy ?? 0) - (a.record.accuracy ?? 0) || b.record.hits - a.record.hits,
    );
}

/** An open call whose day has arrived. */
export function isDue(call: CallPost, now = Date.now()): boolean {
  return !call.outcome && call.settlesOn <= dayKey(now);
}

export function formatAccuracy(accuracy: number | null): string {
  return accuracy === null ? 'No record yet' : `${Math.round(accuracy * 100)}%`;
}
