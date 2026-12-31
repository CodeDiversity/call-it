import { Link } from 'react-router';
import styles from './pages.module.css';

export function NotFoundPage({ what = 'page' }: { what?: 'page' | 'person' }) {
  return (
    <div className={styles.notFound}>
      <title>Not found | Call It</title>
      <h1>{what === 'person' ? 'No one uses that handle' : 'There’s no page here'}</h1>
      <p className={styles.dim}>Check the link, or head back to the feed.</p>
      <Link to="/" className="button">
        Go home
      </Link>
    </div>
  );
}
