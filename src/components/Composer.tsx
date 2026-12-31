import { useId, useState, type FormEvent } from 'react';
import { addDays, dayKey } from '../domain/dates';
import { BODY_LIMIT, CLAIM_LIMIT, createCall, createTextPost } from '../domain/drafts';
import { TOPICS, type Topic } from '../domain/types';
import { useApp } from '../state/AppState';
import { Avatar } from './Avatar';
import styles from './Composer.module.css';
import { Icon } from './Icon';
import { TOPIC_LABELS } from './topics';

type Mode = 'call' | 'text';

const nextWeek = () => dayKey(addDays(Date.now(), 7));

export function Composer({ onPosted }: { onPosted?: () => void }) {
  const { viewer, dispatch } = useApp();
  const [mode, setMode] = useState<Mode>('call');
  const [claim, setClaim] = useState('');
  const [body, setBody] = useState('');
  const [topic, setTopic] = useState<Topic | null>(null);
  const [settlesOn, setSettlesOn] = useState(nextWeek);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const id = useId();
  const isCallMode = mode === 'call';

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const result = isCallMode
      ? createCall({ claim, reasoning: body, topic, settlesOn }, viewer.user.id)
      : createTextPost({ body, topic }, viewer.user.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    dispatch({ type: 'postAdded', post: result.post });
    setClaim('');
    setBody('');
    setTopic(null);
    setSettlesOn(nextWeek());
    setError('');
    setAnnouncement(isCallMode ? 'Your call is posted.' : 'Your post is up.');
    onPosted?.();
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  return (
    <form
      className={styles.composer}
      aria-label="New post"
      noValidate
      onSubmit={submit}
      onChange={() => {
        setError('');
        setAnnouncement('');
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit(event);
      }}
    >
      <Avatar user={viewer.user} />
      <div className={styles.fields}>
        <div className={styles.modes} role="group" aria-label="What to post">
          <button type="button" aria-pressed={isCallMode} onClick={() => switchMode('call')}>
            Make a call
          </button>
          <button type="button" aria-pressed={!isCallMode} onClick={() => switchMode('text')}>
            Write a post
          </button>
        </div>

        {isCallMode && (
          <GrowingField
            id={`${id}-claim`}
            label="Your call"
            placeholder="What’s going to happen?"
            value={claim}
            limit={CLAIM_LIMIT}
            onChange={setClaim}
            large
          />
        )}
        <GrowingField
          id={`${id}-body`}
          label={isCallMode ? 'Your reasoning, optional' : 'Your post'}
          placeholder={isCallMode ? 'Why? (optional)' : 'What’s on your mind?'}
          value={body}
          limit={BODY_LIMIT}
          onChange={setBody}
        />

        <div className={styles.options}>
          <fieldset className={styles.topics}>
            <legend className="visually-hidden">
              {isCallMode ? 'Topic' : 'Topic, optional'}
            </legend>
            {TOPICS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={topic === value}
                onClick={() => {
                  setTopic(topic === value ? null : value);
                  setError('');
                }}
              >
                <Icon name={value} size={16} />
                {TOPIC_LABELS[value]}
              </button>
            ))}
          </fieldset>
          {isCallMode && (
            <label className={styles.date}>
              Settles
              <input
                type="date"
                min={dayKey(Date.now())}
                value={settlesOn}
                onChange={(event) => setSettlesOn(event.target.value)}
              />
            </label>
          )}
        </div>

        <div className={styles.footer}>
          <p role="alert" className={styles.error}>
            {error}
          </p>
          <button type="submit" className="button">
            {isCallMode ? 'Call it' : 'Post'}
          </button>
        </div>
        <p role="status" className="visually-hidden">
          {announcement}
        </p>
      </div>
    </form>
  );
}

interface GrowingFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  limit: number;
  onChange: (value: string) => void;
  large?: boolean;
}

function GrowingField({ id, label, placeholder, value, limit, onChange, large }: GrowingFieldProps) {
  const left = limit - value.length;
  return (
    <div className={styles.field} data-large={large || undefined}>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      {/* The hidden copy of the text sets the height, so the field grows as you type.
          An empty field makes room for its placeholder instead. */}
      <div className={styles.grow} data-value={value || placeholder}>
        <textarea
          id={id}
          rows={1}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {left <= 40 && (
        <span className={styles.left} data-over={left < 0 || undefined}>
          {left < 0 ? `${-left} over` : `${left} left`}
        </span>
      )}
    </div>
  );
}
