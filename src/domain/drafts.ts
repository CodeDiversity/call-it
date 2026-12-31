import { dayKey } from './dates';
import type { CallPost, DayKey, TextPost, Topic } from './types';

export const BODY_LIMIT = 280;
export const CLAIM_LIMIT = 140;

export interface TextDraft {
  body: string;
  topic: Topic | null;
}

export interface CallDraft {
  claim: string;
  reasoning: string;
  topic: Topic | null;
  settlesOn: DayKey;
}

export type DraftResult<P> = { ok: true; post: P } | { ok: false; error: string };

const newId = (now: number) =>
  `${now.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function createTextPost(
  draft: TextDraft,
  authorId: string,
  now = Date.now(),
): DraftResult<TextPost> {
  const body = draft.body.trim();
  if (!body) return { ok: false, error: 'Write something first.' };
  if (body.length > BODY_LIMIT) {
    return { ok: false, error: `Keep posts to ${BODY_LIMIT} characters.` };
  }
  return {
    ok: true,
    post: { kind: 'text', id: newId(now), authorId, createdAt: now, body, topic: draft.topic, likes: 0 },
  };
}

export function createCall(
  draft: CallDraft,
  authorId: string,
  now = Date.now(),
): DraftResult<CallPost> {
  const claim = draft.claim.trim();
  const reasoning = draft.reasoning.trim();
  if (!claim) return { ok: false, error: 'Say what you think will happen.' };
  if (claim.length > CLAIM_LIMIT) {
    return { ok: false, error: `Keep the call to ${CLAIM_LIMIT} characters.` };
  }
  if (reasoning.length > BODY_LIMIT) {
    return { ok: false, error: `Keep your reasoning to ${BODY_LIMIT} characters.` };
  }
  if (!draft.topic) return { ok: false, error: 'Pick a topic for this call.' };
  if (!draft.settlesOn) return { ok: false, error: 'Pick the day this call settles.' };
  if (draft.settlesOn < dayKey(now)) {
    return { ok: false, error: 'Pick a settle date that is today or later.' };
  }
  return {
    ok: true,
    post: {
      kind: 'call',
      id: newId(now),
      authorId,
      createdAt: now,
      claim,
      reasoning,
      topic: draft.topic,
      settlesOn: draft.settlesOn,
      outcome: null,
      agrees: 0,
      doubts: 0,
    },
  };
}
