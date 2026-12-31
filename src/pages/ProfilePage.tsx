import { useEffect } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router';
import { Avatar } from '../components/Avatar';
import { PostItem } from '../components/PostItem';
import { RecordStrip } from '../components/RecordStrip';
import { Tabs } from '../components/Tabs';
import { TOPIC_LABELS } from '../components/topics';
import { formatMonth } from '../domain/dates';
import { formatAccuracy, type TrackRecord } from '../domain/record';
import { TOPICS, type Post, type User } from '../domain/types';
import { useApp } from '../state/AppState';
import { NotFoundPage } from './NotFoundPage';
import styles from './pages.module.css';

export function ProfilePage() {
  const { handle } = useParams();
  const { state, people } = useApp();
  const person = [...people.values()].find(({ user }) => user.handle === handle);
  if (!person) return <NotFoundPage what="person" />;

  const { user, record } = person;
  return (
    <>
      <title>{`${user.name} | Call It`}</title>
      <header className={styles.profile}>
        <Avatar user={user} size={84} />
        <div>
          <h1>{user.name}</h1>
          <p className={styles.dim}>@{user.handle}</p>
        </div>
        <p className={styles.bio}>{user.bio}</p>
        <p className={styles.dim}>Joined {formatMonth(user.joinedAt)}</p>
      </header>
      <RecordPanel user={user} record={record} />
      <History
        record={record}
        posts={state.posts.filter((post) => post.authorId === user.id && post.kind === 'text')}
        isViewer={user.id === state.viewerId}
      />
    </>
  );
}

function RecordPanel({ user, record }: { user: User; record: TrackRecord }) {
  const { streak } = record;
  const hasCalls = record.settled + record.openCalls.length > 0;
  return (
    <section className={styles.record} aria-labelledby="record-heading">
      <h2 id="record-heading" className="visually-hidden">
        Track record
      </h2>
      <div className={styles.summary}>
        <p className={record.settled ? styles.figure : styles.noFigure}>
          {formatAccuracy(record.accuracy)}
        </p>
        {record.settled > 0 && (
          <p>
            {record.hits} of {record.settled} calls right
            {streak && streak.length > 1 && (
              <span className={styles.streak}>
                {streak.length} {streak.result === 'hit' ? 'right' : 'missed'} in a row
              </span>
            )}
          </p>
        )}
      </div>
      {hasCalls && <RecordStrip user={user} record={record} />}
      {record.settled > 0 && (
        <dl className={styles.topics}>
          {TOPICS.filter((topic) => record.byTopic[topic].settled > 0).map((topic) => {
            const { hits, settled } = record.byTopic[topic];
            return (
              <div key={topic}>
                <dt>{TOPIC_LABELS[topic]}</dt>
                <dd>
                  {hits} of {settled}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}

interface HistoryProps {
  record: TrackRecord;
  posts: Post[];
  isViewer: boolean;
}

function History({ record, posts, isViewer }: HistoryProps) {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const tab = params.get('tab') === 'posts' ? 'posts' : 'calls';
  const callId = params.get('call');

  // `key` changes on every navigation, so following the same link twice scrolls again.
  useEffect(() => {
    if (callId) document.getElementById(`post-${callId}`)?.scrollIntoView({ block: 'center' });
  }, [callId, key]);

  const settled = record.settledCalls.toReversed();
  const newestPosts = posts.toSorted((a, b) => b.createdAt - a.createdAt);
  const list = (items: Post[]) =>
    items.map((post) => (
      <PostItem key={post.id} post={post} showRecord={false} highlighted={post.id === callId} />
    ));

  return (
    <>
      <Tabs
        label="History"
        options={[
          { value: 'calls', label: `Calls ${record.settled + record.openCalls.length}` },
          { value: 'posts', label: `Posts ${posts.length}` },
        ]}
        value={tab}
        onChange={(value) =>
          setParams(value === 'posts' ? { tab: 'posts' } : {}, {
            replace: true,
            preventScrollReset: true,
          })
        }
      />
      {tab === 'calls' && (
        <>
          {record.openCalls.length > 0 && <h2 className={styles.group}>Open</h2>}
          {list(record.openCalls)}
          {settled.length > 0 && <h2 className={styles.group}>Settled</h2>}
          {list(settled)}
          {!settled.length && !record.openCalls.length && (
            <p className={styles.empty}>
              {isViewer ? 'Make a call from Home to start your record.' : 'No calls yet.'}
            </p>
          )}
        </>
      )}
      {tab === 'posts' &&
        (newestPosts.length ? (
          list(newestPosts)
        ) : (
          <p className={styles.empty}>
            {isViewer ? 'Anything you post from Home shows up here.' : 'No posts yet.'}
          </p>
        ))}
    </>
  );
}
