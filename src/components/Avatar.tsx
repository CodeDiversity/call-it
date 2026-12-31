import type { User } from '../domain/types';
import styles from './Avatar.module.css';

/** A pool ball with the person's initials where the number would be. */
export function Avatar({ user, size = 44 }: { user: User; size?: number }) {
  const initials = user.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2);
  return (
    <span
      aria-hidden="true"
      className={styles.ball}
      data-striped={user.avatar.striped || undefined}
      style={{ width: size, fontSize: size * 0.27, ['--ball' as string]: user.avatar.color }}
    >
      <span className={styles.spot}>{initials}</span>
    </span>
  );
}
