export const TOPICS = ['sports', 'cars', 'finance'] as const;
export type Topic = (typeof TOPICS)[number];

export type CallResult = 'hit' | 'miss';
export type Side = 'agree' | 'doubt';

/** A calendar day in the viewer's time zone, as YYYY-MM-DD. */
export type DayKey = string;

export interface User {
  id: string;
  handle: string;
  name: string;
  bio: string;
  joinedAt: number;
  avatar: { color: string; striped: boolean };
}

interface PostBase {
  id: string;
  authorId: string;
  createdAt: number;
}

/** An ordinary post. */
export interface TextPost extends PostBase {
  kind: 'text';
  body: string;
  topic: Topic | null;
  /** Likes from everyone except the viewer. */
  likes: number;
}

/** A prediction. It counts toward its author's record once it has an outcome. */
export interface CallPost extends PostBase {
  kind: 'call';
  claim: string;
  reasoning: string;
  topic: Topic;
  settlesOn: DayKey;
  outcome: { result: CallResult; at: number } | null;
  /** Sides taken by everyone except the viewer. */
  agrees: number;
  doubts: number;
}

export type Post = TextPost | CallPost;

export interface AppState {
  viewerId: string;
  users: User[];
  posts: Post[];
  /** The viewer's own reactions, kept apart from the counts on each post. */
  likedPostIds: string[];
  sides: Record<string, Side>;
}

export const isCall = (post: Post): post is CallPost => post.kind === 'call';
