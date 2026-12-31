export const profilePath = (handle: string) => `/u/${handle}`;

/** Opens the author's profile at one call. */
export const callPath = (handle: string, callId: string) =>
  `${profilePath(handle)}?call=${encodeURIComponent(callId)}`;
