"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { ApiError, apiFetch, usingApi } from "./api";
import { toUser, type ApiUser } from "./api-mappers";
import { demoUsers } from "./demo-data";
import {
  ACCESS_COOKIE,
  cookieOptions,
  REFRESH_COOKIE,
  type Tokens,
} from "./session";
import type { Page, User } from "./types";
import { loginSchema, newUserSchema } from "./validation";

// Server actions are public endpoints. Input is validated here, and with a
// backend every change is authorised by the API against the caller's token.
// Without a backend they change nothing.

export type FailReason =
  "emailTaken" | "forbidden" | "expired" | "invalid" | "tooMany" | "failed";
export type ActionResult = { ok: true } | { ok: false; reason: FailReason };

const done: ActionResult = { ok: true };
const fail = (reason: FailReason): ActionResult => ({ ok: false, reason });

const reasons: Record<number, FailReason> = {
  401: "expired",
  403: "forbidden",
  409: "emailTaken",
  429: "tooMany",
};

const userId = z.union([z.uuid(), z.string().regex(/^\d{1,10}$/)]);
const status = z.enum(["active", "inactive"]);

const accessToken = async () => (await cookies()).get(ACCESS_COOKIE)?.value;

async function send(path: string, init: RequestInit): Promise<ActionResult> {
  if (!usingApi()) return done;
  try {
    await apiFetch(path, { ...init, token: await accessToken() });
    return done;
  } catch (error) {
    const code = error instanceof ApiError ? error.status : 0;
    return fail(reasons[code] ?? "failed");
  }
}

export async function signIn(values: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return fail("invalid");
  if (!usingApi()) return done;

  try {
    const tokens = await apiFetch<Tokens>("/auth/login", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
    const jar = await cookies();
    jar.set(
      ACCESS_COOKIE,
      tokens.access_token,
      cookieOptions(tokens.access_token),
    );
    jar.set(
      REFRESH_COOKIE,
      tokens.refresh_token,
      cookieOptions(tokens.refresh_token),
    );
    return done;
  } catch (error) {
    const code = error instanceof ApiError ? error.status : 0;
    if (code === 401 || code === 400) return fail("invalid");
    return fail(reasons[code] ?? "failed");
  }
}

export async function signOut() {
  // Revokes the refresh token; the cookies go even if the API is down.
  await send("/auth/logout", { method: "POST" });
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export async function setUserStatus(id: string, next: string) {
  const parsed = z.tuple([userId, status]).safeParse([id, next]);
  if (!parsed.success) return fail("invalid");

  return send(`/users/${parsed.data[0]}`, {
    method: "PATCH",
    body: JSON.stringify({ status: parsed.data[1].toUpperCase() }),
  });
}

export async function deleteUser(id: string) {
  const parsed = userId.safeParse(id);
  if (!parsed.success) return fail("invalid");

  return send(`/users/${parsed.data}`, { method: "DELETE" });
}

export async function createUser(values: unknown) {
  const parsed = newUserSchema.safeParse(values);
  if (!parsed.success) return fail("invalid");
  const { name, email, password, role } = parsed.data;

  return send("/users", {
    method: "POST",
    body: JSON.stringify({
      full_name: name,
      email,
      password,
      role: role.toUpperCase(),
    }),
  });
}

/** Every user, for the CSV export (the list itself is paged). */
export async function exportUsers(): Promise<User[]> {
  if (!usingApi()) return demoUsers;

  const token = await accessToken();
  const users: User[] = [];
  let pages = 1;
  for (let page = 1; page <= pages; page += 1) {
    const result = await apiFetch<Page<ApiUser>>(
      `/users?skip=${page}&take=100`,
      { token },
    );
    pages = result.pageCount;
    users.push(...result.data.map(toUser));
  }
  return users;
}
