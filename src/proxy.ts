import NextAuth from "next-auth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * NextAuth rewrites `request.nextUrl` to `AUTH_URL`/`NEXTAUTH_URL` (and to
 * `http://localhost:3000` when it is unset), so build redirects from the
 * forwarded host headers instead of the rewritten URL.
 */
function getRequestOrigin(request: NextRequest) {
  const host = (
    request.headers.get("x-forwarded-host") ?? request.headers.get("host")
  )
    ?.split(",")[0]
    ?.trim();

  if (!host) return request.nextUrl.origin;

  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    request.nextUrl.protocol.replace(/:$/, "");

  return `${proto}://${host}`;
}

export const proxy = auth((request) => {
  const isLoggedIn = Boolean(request.auth?.user);
  const { pathname, searchParams } = request.nextUrl;
  const isProtected =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/projects" ||
    pathname.startsWith("/projects/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/");

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", getRequestOrigin(request));
    loginUrl.searchParams.set("callbackUrl", pathname);
    for (const key of ["registered", "error", "loggedOut"]) {
      const value = searchParams.get(key);
      if (value) loginUrl.searchParams.set(key, value);
    }
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", getRequestOrigin(request)));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/profile/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
