/**
 * Talks to the optional backend (Trilingo-Api). Server only: the API key and
 * the tokens must never reach the browser. Used by pages, actions and proxy.
 */
export const apiUrl = () => process.env.API_URL?.trim().replace(/\/+$/, "");

export const usingApi = () => Boolean(apiUrl());

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message = `The API answered ${status}`,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  { token, ...init }: RequestInit & { token?: string } = {},
): Promise<T> {
  const response = await fetch(`${apiUrl()}/api${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.API_KEY ?? "",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.message);
  }
  return response.json() as Promise<T>;
}
