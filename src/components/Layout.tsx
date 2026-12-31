import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { isDue } from '../domain/record';
import { useApp } from '../state/AppState';
import { Icon } from './Icon';
import styles from './Layout.module.css';
import { profilePath } from './paths';
import { Sidebar } from './Sidebar';

export function Layout() {
  const { viewer, saveFailed } = useApp();
  const due = viewer.record.openCalls.filter((call) => isDue(call)).length;

  return (
    <div className={styles.layout}>
      <div className={styles.rail}>
        <Link to="/" className={styles.wordmark} aria-label="Call It, home">
          call <span className={styles.i}>ı</span>t
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <NavLink to="/" end>
            <Icon name="home" size={22} />
            Home
          </NavLink>
          <NavLink to={profilePath(viewer.user.handle)}>
            <Icon name="person" size={22} />
            Profile
            {due > 0 && (
              <span className={styles.due}>
                {due} due<span className="visually-hidden"> to settle</span>
              </span>
            )}
          </NavLink>
        </nav>
      </div>
      <main className={styles.main}>
        {saveFailed && (
          <p role="alert" className={styles.saveFailed}>
            This browser isn’t saving changes, so new posts will be lost when you close the tab.
            Free up storage or leave private browsing.
          </p>
        )}
        <Outlet />
      </main>
      <Sidebar />
      <ScrollRestoration />
    </div>
  );
}
