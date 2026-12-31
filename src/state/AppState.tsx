import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { createSeed } from '../data/seed';
import { loadState, parseState, saveState, STORAGE_KEY } from '../data/storage';
import { buildRecord, type TrackRecord } from '../domain/record';
import type { AppState, User } from '../domain/types';
import { reducer, type Action } from './reducer';

export interface Person {
  user: User;
  record: TrackRecord;
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Everyone, with the record worked out from their calls. */
  people: Map<string, Person>;
  viewer: Person;
  saveFailed: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, () => loadState() ?? createSeed());
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => setSaveFailed(!saveState(state)), [state]);

  // Follow changes made in another tab, so the two don't overwrite each other.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = parseState(event.newValue);
      if (next) dispatch({ type: 'stateReplaced', state: next });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const people = useMemo(
    () =>
      new Map(
        state.users.map((user) => [user.id, { user, record: buildRecord(state.posts, user.id) }]),
      ),
    [state.users, state.posts],
  );

  const value = useMemo(
    () => ({ state, dispatch, people, viewer: people.get(state.viewerId)!, saveFailed }),
    [state, people, saveFailed],
  );

  return <AppContext value={value}>{children}</AppContext>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppStateProvider');
  return value;
}
