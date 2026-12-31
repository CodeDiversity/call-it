import { isCall, type AppState, type CallResult, type Post, type Side } from '../domain/types';

export type Action =
  | { type: 'postAdded'; post: Post }
  | { type: 'likeToggled'; postId: string }
  | { type: 'sideToggled'; postId: string; side: Side }
  | { type: 'callSettled'; postId: string; result: CallResult; at: number }
  | { type: 'stateReplaced'; state: AppState };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'postAdded':
      return { ...state, posts: [action.post, ...state.posts] };

    case 'likeToggled': {
      const liked = state.likedPostIds.includes(action.postId);
      return {
        ...state,
        likedPostIds: liked
          ? state.likedPostIds.filter((id) => id !== action.postId)
          : [...state.likedPostIds, action.postId],
      };
    }

    case 'sideToggled': {
      const call = state.posts.filter(isCall).find((post) => post.id === action.postId);
      // Sides close with the call, and authors are already on their own.
      if (!call || call.outcome || call.authorId === state.viewerId) return state;
      const { [call.id]: current, ...others } = state.sides;
      return {
        ...state,
        sides: current === action.side ? others : { ...others, [call.id]: action.side },
      };
    }

    case 'callSettled':
      return {
        ...state,
        posts: state.posts.map((post) =>
          // A result is final: a settled call never changes, and only its author can settle it.
          isCall(post) &&
          post.id === action.postId &&
          post.authorId === state.viewerId &&
          !post.outcome
            ? { ...post, outcome: { result: action.result, at: action.at } }
            : post,
        ),
      };

    case 'stateReplaced':
      return action.state;
  }
}
