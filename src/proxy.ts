import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { usingApi } from "./lib/api";
import {
  ACCESS_COOKIE,
  cookieOptions,
  isFresh,
  REFRESH_COOKIE,
  refreshTokens,
  type Tokens,
} from "./lib/session";

const handleLocale = createMiddleware(routing);
const dashboard = new RegExp(`^/(${routing.locales.join("|")})/dashboard(/|$)`);

// With a backend, accounts are created by an administrator.
const accountPages = new RegExp(
  `^/(${routing.locales.join("|")})/(register|forgot-password)/?$`,
);

export default async function proxy(request: NextRequest) {
  const account = usingApi() && request.nextUrl.pathname.match(accountPages);
  if (account) {
    return NextResponse.redirect(new URL(`/${account[1]}/login`, request.url));
  }

  const match = request.nextUrl.pathname.match(dashboard);
  // Without a backend there is nothing to sign in to.
  if (!match || !usingApi()) return handleLocale(request);

  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (isFresh(access)) return handleLocale(request);

  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  let tokens: Tokens | null = null;
  if (refresh && isFresh(refresh)) {
    try {
      tokens = await refreshTokens(refresh);
    } catch {
      // The API is unreachable: keep the session; the page shows the error.
      return handleLocale(request);
    }
  }

  if (!tokens) {
    const response = NextResponse.redirect(
      new URL(`/${match[1]}/login`, request.url),
    );
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const fresh = [
    [ACCESS_COOKIE, tokens.access_token],
    [REFRESH_COOKIE, tokens.refresh_token],
  ];
  // On the request, so this render sees them; on the response, for the browser.
  for (const [name, value] of fresh) request.cookies.set(name, value);
  const response = handleLocale(request);
  for (const [name, value] of fresh) {
    response.cookies.set(name, value, cookieOptions(value));
  }
  return response;
}

export const config = {
  // Skip API routes, Next internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
