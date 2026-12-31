import { useState } from 'react';
import { formatDay } from '../domain/dates';
import { isDue } from '../domain/record';
import type { CallPost, CallResult, Side } from '../domain/types';
import { useApp } from '../state/AppState';
import styles from './CallCard.module.css';
import { CallMark } from './CallMark';
import { Icon } from './Icon';
import { TOPIC_LABELS } from './topics';

function statusText(call: CallPost): string {
  if (call.outcome) {
    const day = formatDay(call.outcome.at);
    return call.outcome.result === 'hit' ? `Called it on ${day}` : `Missed on ${day}`;
  }
  return isDue(call) ? 'Due, waiting on the result' : `Settles ${formatDay(call.settlesOn)}`;
}

export function CallCard({ call }: { call: CallPost }) {
  const { state } = useApp();
  const result = call.outcome?.result ?? 'open';
  const isOwn = call.authorId === state.viewerId;

  return (
    <div className={styles.card} data-result={result}>
      <div className={styles.top}>
        <p className={styles.claim}>{call.claim}</p>
        {/* Keyed by result so the mark animates when the call settles. */}
        <span key={result} className={styles.mark}>
          <CallMark result={result} size={30} />
        </span>
      </div>
      {call.reasoning && <p className={styles.reasoning}>{call.reasoning}</p>}
      <p className={styles.meta}>
        <span className={styles.topic}>
          <Icon name={call.topic} size={16} />
          {TOPIC_LABELS[call.topic]}
        </span>
        <span className={styles.status}>{statusText(call)}</span>
      </p>
      <Sides call={call} canTake={!isOwn && !call.outcome} />
      {isOwn && !call.outcome && <SettleControl call={call} />}
    </div>
  );
}

function Sides({ call, canTake }: { call: CallPost; canTake: boolean }) {
  const { state, dispatch } = useApp();
  const mine = state.sides[call.id];
  const agrees = call.agrees + (mine === 'agree' ? 1 : 0);
  const doubts = call.doubts + (mine === 'doubt' ? 1 : 0);
  const total = agrees + doubts;
  if (!total && !canTake) return <p className={styles.noSides}>No one has taken a side yet.</p>;
  const agreeShare = total ? Math.round((agrees / total) * 100) : 50;

  const side = (value: Side, label: string, count: number) => {
    const content = (
      <>
        {label} <span className={styles.count}>{count}</span>
      </>
    );
    if (!canTake) {
      return (
        <span className={styles.side} data-mine={mine === value || undefined}>
          {content}
          {mine === value && <span className={styles.yours}>Your side</span>}
        </span>
      );
    }
    return (
      <button
        type="button"
        className={styles.side}
        aria-pressed={mine === value}
        onClick={() => dispatch({ type: 'sideToggled', postId: call.id, side: value })}
      >
        {content}
      </button>
    );
  };

  return (
    <div className={styles.sides}>
      <div className={styles.split} aria-hidden="true">
        <span style={{ width: `${agreeShare}%` }} />
      </div>
      <div className={styles.sideRow}>
        {side('agree', 'Agree', agrees)}
        {side('doubt', 'Doubt', doubts)}
      </div>
    </div>
  );
}

function SettleControl({ call }: { call: CallPost }) {
  const { dispatch } = useApp();
  const [asking, setAsking] = useState(false);
  const settle = (result: CallResult) =>
    dispatch({ type: 'callSettled', postId: call.id, result, at: Date.now() });

  if (!asking) {
    return (
      <button
        type="button"
        className={isDue(call) ? 'button' : 'button-quiet'}
        onClick={() => setAsking(true)}
      >
        Settle this call
      </button>
    );
  }
  return (
    <fieldset className={styles.settle}>
      <legend>Did it happen? This goes on your record and can’t be changed.</legend>
      <button type="button" className="button-quiet" autoFocus onClick={() => settle('hit')}>
        Yes, I called it
      </button>
      <button type="button" className="button-quiet" onClick={() => settle('miss')}>
        No, I missed
      </button>
      <button type="button" className={styles.cancel} onClick={() => setAsking(false)}>
        Not yet
      </button>
    </fieldset>
  );
}
