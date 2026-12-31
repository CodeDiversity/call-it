import type { ReactNode } from 'react';
import type { Topic } from '../domain/types';

type IconName = 'home' | 'person' | 'heart' | Topic;

const paths: Record<IconName, ReactNode> = {
  home: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />,
  person: (
    <>
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20c.8-3.8 3.7-5.5 7.5-5.5s6.7 1.7 7.5 5.5" />
    </>
  ),
  heart: (
    <path d="M12 20S4 15.2 4 9.5A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 20 9.5C20 15.2 12 20 12 20z" />
  ),
  sports: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17M3.5 12h17M6 6c3.5 3.5 3.5 8.5 0 12M18 6c-3.5 3.5-3.5 8.5 0 12" />
    </>
  ),
  cars: (
    <>
      <path d="M3.5 16.5v-4l2-1 2-4.5h8l3 4.5 2 1v4z" />
      <circle cx="7.5" cy="17" r="1.8" />
      <circle cx="16.5" cy="17" r="1.8" />
    </>
  ),
  finance: <path d="M4 5v14.5h16M7.5 15l4-4.5 3 2.5L20 7" />,
};

/** Decorative: always place next to text or inside a labelled control. */
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size < 18 ? 2 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      {paths[name]}
    </svg>
  );
}
