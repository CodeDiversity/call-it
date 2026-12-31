import { useState } from 'react';
import { Link } from 'react-router';
import { createSeed } from '../data/seed';
import { formatDay } from '../domain/dates';
import { isDue, MIN_SETTLED_TO_RANK, rankRecords } from '../domain/record';
import { useApp } from '../state/AppState';
import { Avatar } from './Avatar';
import { callPath, profilePath } from './paths';
import { RecordBadge } from './RecordStrip';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { people } = useApp();
  const everyone = [...people.values()];
  const ranked = rankRecords(everyone).slice(0, 5);
  const settlingSoon = everyone
    .flatMap(({ user, record }) => record.openCalls.map((call) => ({ user, call })))
    .filter(({ call }) => !isDue(call))
    .sort((a, b) => a.call.settlesOn.localeCompare(b.call.settlesOn))
    .slice(0, 4);

  return (
    <aside className={styles.sidebar} aria-label="Records and upcoming results">
      {ranked.length > 0 && (
        <section>
          <h2>Best records</h2>
          <p className={styles.note}>With at least {MIN_SETTLED_TO_RANK} settled calls</p>
          <ol className={styles.records}>
            {ranked.map(({ user, record }) => (
              <li key={user.id}>
                <Link to={profilePath(user.handle)}>
                  <Avatar user={user} size={34} />
                  <span className={styles.person}>
                    <span className={styles.name}>{user.name}</span>
                    <RecordBadge record={record} />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      {settlingSoon.length > 0 && (
        <section>
          <h2>Settling soon</h2>
          <ul className={styles.soon}>
            {settlingSoon.map(({ user, call }) => (
              <li key={call.id}>
                <Link to={callPath(user.handle, call.id)}>
                  <span className={styles.claim}>{call.claim}</span>
                  <span className={styles.note}>
                    {user.name}, {formatDay(call.settlesOn)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ResetDemo />
    </aside>
  );
}

function ResetDemo() {
  const { dispatch } = useApp();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={styles.reset} onClick={() => setAsking(true)}>
        Reset demo data
      </button>
    );
  }
  return (
    <div className={styles.confirm}>
      <p>This removes everything you’ve posted and settled.</p>
      <button
        type="button"
        className="button-quiet"
        onClick={() => {
          dispatch({ type: 'stateReplaced', state: createSeed() });
          setAsking(false);
        }}
      >
        Reset
      </button>
      <button type="button" className={styles.reset} autoFocus onClick={() => setAsking(false)}>
        Keep my data
      </button>
    </div>
  );
}
