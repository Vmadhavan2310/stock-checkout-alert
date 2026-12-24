import { IS_DEV } from "../constants";

export type SessionToken = typeof shopify.sessionToken;

export const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

/** Fetch with a fresh Shopify session token attached. */
export async function authedFetch(
  sessionToken: SessionToken,
  url: string,
  init: RequestInit = {},
) {
  const token = await sessionToken.get();

  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(IS_DEV ? { "ngrok-skip-browser-warning": "true" } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
}