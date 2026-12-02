import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Quick check before account pages load: no session cookie → go to /login.
// This only checks that the cookie exists; the API still validates the token,
// and pages that call getCurrentUser() send expired sessions back to /login.
const SESSION_COOKIE = "access_token";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/my-account/:path*", "/profile"],
};
