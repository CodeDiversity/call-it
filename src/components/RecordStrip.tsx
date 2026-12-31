import { Link } from 'react-router';
import { formatAccuracy, type TrackRecord } from '../domain/record';
import type { CallPost, User } from '../domain/types';
import { CallMark } from './CallMark';
import { callPath } from './paths';
import styles from './RecordStrip.module.css';

const RECENT = 8;

/** The badge beside every name: recent results, oldest to newest, and overall accuracy. */
export function RecordBadge({ record }: { record: TrackRecord }) {
  if (!record.settled) return <span className={styles.badge}>No record yet</span>;
  return (
    <span className={styles.badge}>
      <span className={styles.small}>
        {record.settledCalls.slice(-RECENT).map((call) => (
          <span key={call.id} className={styles.slot} data-result={call.outcome!.result}>
            <CallMark result={call.outcome!.result} size={7} />
          </span>
        ))}
      </span>
      <span>
        {formatAccuracy(record.accuracy)}
        <span className="visually-hidden">
          {' '}accuracy, {record.hits} of {record.settled} calls right
        </span>
      </span>
    </span>
  );
}

/** Every call this person has made. Each mark leads to its call. */
export function RecordStrip({ user, record }: { user: User; record: TrackRecord }) {
  const item = (call: CallPost) => {
    const result = call.outcome?.result ?? 'open';
    const label = { hit: 'Called it', miss: 'Missed', open: 'Open' }[result];
    return (
      <li key={call.id} className={styles.slot} data-result={result}>
        <Link
          to={callPath(user.handle, call.id)}
          preventScrollReset
          title={`${label}: ${call.claim}`}
          aria-label={`${label}: ${call.claim}`}
        >
          <CallMark result={result} size={22} />
        </Link>
      </li>
    );
  };
  return (
    <ol className={styles.large} aria-label="All calls, oldest result first, then open calls">
      {record.settledCalls.map(item)}
      {record.openCalls.map(item)}
    </ol>
  );
}
