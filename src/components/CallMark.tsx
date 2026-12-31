import type { CallResult } from '../domain/types';
import styles from './CallMark.module.css';

/** Ball sunk for a hit, a crossed ring for a miss, an empty pocket while open. */
export function CallMark({ result, size }: { result: CallResult | 'open'; size: number }) {
  return (
    <span
      aria-hidden="true"
      className={styles.mark}
      data-result={result}
      style={{ width: size, height: size }}
    >
      {result !== 'open' && size >= 16 && (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d={result === 'hit' ? 'M4.5 8.3 7 10.7 11.5 5.7' : 'm5.3 5.3 5.4 5.4m0-5.4-5.4 5.4'}
          />
        </svg>
      )}
    </span>
  );
}
