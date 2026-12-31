import { Link } from 'react-router';
import { formatAge } from '../domain/dates';
import type { Post, TextPost } from '../domain/types';
import { useApp } from '../state/AppState';
import { Avatar } from './Avatar';
import { CallCard } from './CallCard';
import { Icon } from './Icon';
import { profilePath } from './paths';
import styles from './PostItem.module.css';
import { RecordBadge } from './RecordStrip';

interface PostItemProps {
  post: Post;
  /** Turn off where the author's record is already on the page. */
  showRecord?: boolean;
  highlighted?: boolean;
}

export function PostItem({ post, showRecord = true, highlighted = false }: PostItemProps) {
  const { people } = useApp();
  const author = people.get(post.authorId);
  if (!author) return null;
  const { user, record } = author;

  return (
    <article
      id={`post-${post.id}`}
      className={styles.post}
      data-highlighted={highlighted || undefined}
    >
      <Link to={profilePath(user.handle)} tabIndex={-1} aria-hidden="true">
        <Avatar user={user} />
      </Link>
      <div className={styles.main}>
        <header className={styles.byline}>
          <Link to={profilePath(user.handle)} className={styles.name}>
            {user.name}
          </Link>
          <time
            className={styles.age}
            dateTime={new Date(post.createdAt).toISOString()}
            title={new Date(post.createdAt).toLocaleString()}
          >
            {formatAge(post.createdAt)}
          </time>
          <span className={styles.handle}>@{user.handle}</span>
          {showRecord && <RecordBadge record={record} />}
        </header>
        {post.kind === 'call' ? (
          <CallCard call={post} />
        ) : (
          <>
            <p className={styles.body}>{post.body}</p>
            <LikeButton post={post} />
          </>
        )}
      </div>
    </article>
  );
}

function LikeButton({ post }: { post: TextPost }) {
  const { state, dispatch } = useApp();
  const liked = state.likedPostIds.includes(post.id);
  const count = post.likes + (liked ? 1 : 0);
  return (
    <button
      type="button"
      className={styles.like}
      aria-pressed={liked}
      aria-label={`Like, ${count} so far`}
      onClick={() => dispatch({ type: 'likeToggled', postId: post.id })}
    >
      <Icon name="heart" size={17} />
      {count}
    </button>
  );
}
