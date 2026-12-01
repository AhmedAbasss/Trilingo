import { apiFetch, ApiError } from "./api";

/** Sign-in tokens live in HTTP-only cookies. */
export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export type Tokens = { access_token: string; refresh_token: string };

/** Expiry of a JWT in ms, read without verifying (the API verifies). */
export function expiresAt(token: string | undefined) {
  try {
    const payload = token!.split(".")[1];
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/** True while the token is good for at least another half minute. */
export const isFresh = (token: string | undefined) =>
  expiresAt(token) > Date.now() + 30_000;

export function cookieOptions(token: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false,
    path: "/",
    expires: new Date(expiresAt(token)),
  };
}

// The API rotates refresh tokens, so requests arriving together must share one
// refresh; otherwise all but the first would be signed out.
const pending = new Map<string, Promise<Tokens | null>>();

/** New tokens, or `null` when the API no longer accepts the refresh token. */
export function refreshTokens(refreshToken: string) {
  let result = pending.get(refreshToken);
  if (!result) {
    result = apiFetch<Tokens>("/auth/refresh", {
      method: "POST",
      token: refreshToken,
    }).catch((error) => {
      if (error instanceof ApiError && error.status < 500) return null;
      throw error;
    });
    pending.set(refreshToken, result);
    const forget = () => pending.delete(refreshToken);
    result.then(() => setTimeout(forget, 30_000), forget);
  }
  return result;
}
