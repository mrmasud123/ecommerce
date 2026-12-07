import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Quick check before any admin page loads: no admin cookie → go to /login.
// This only checks that the cookie exists. Every page also calls requireAdmin(),
// which asks the API whether the token is valid and the account is an ADMIN.
const ADMIN_COOKIE = "admin_token";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(ADMIN_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except the login page and Next.js's own files.
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico).*)"],
};
