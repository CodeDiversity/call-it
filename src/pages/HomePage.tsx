import { useMemo, useState } from 'react';
import { Composer } from '../components/Composer';
import { PostItem } from '../components/PostItem';
import { Tabs } from '../components/Tabs';
import { TOPIC_LABELS } from '../components/topics';
import { isCall, TOPICS, type Post, type Topic } from '../domain/types';
import { useApp } from '../state/AppState';
import styles from './pages.module.css';

type Filter = 'all' | 'calls' | Topic;

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'calls', label: 'Calls only' },
  ...TOPICS.map((topic) => ({ value: topic, label: TOPIC_LABELS[topic] })),
];

function matches(post: Post, filter: Filter): boolean {
  if (filter === 'all') return true;
  if (filter === 'calls') return isCall(post);
  return post.topic === filter;
}

export function HomePage() {
  const { state } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const posts = useMemo(
    () =>
      state.posts
        .filter((post) => matches(post, filter))
        .sort((a, b) => b.createdAt - a.createdAt),
    [state.posts, filter],
  );

  return (
    <>
      <title>Home | Call It</title>
      <h1 className="visually-hidden">Home</h1>
      {/* Show everything after posting, so a new post is never hidden by a filter. */}
      <Composer onPosted={() => setFilter('all')} />
      <Tabs label="Show" options={filters} value={filter} onChange={setFilter} />
      {posts.length ? (
        posts.map((post) => <PostItem key={post.id} post={post} />)
      ) : (
        <p className={styles.empty}>Nothing here yet. Make the first call above.</p>
      )}
    </>
  );
}
