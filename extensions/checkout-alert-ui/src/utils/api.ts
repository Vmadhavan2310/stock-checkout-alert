export type SessionToken = typeof shopify.sessionToken;

export const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

/** fetch with the Shopify session token + ngrok header attached. */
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
      "ngrok-skip-browser-warning": "true",
      ...(init.headers as Record<string, string> | undefined),
    },
  });
}