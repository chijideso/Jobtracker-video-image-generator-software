import { NextResponse, type NextRequest } from "next/server";

export default async function middleware(request: NextRequest) {
  // 1. Better Auth stores the session in a cookie named "better-auth.session_token"
  // (Note: The name might vary slightly depending on your config, check your dev tools)
  const sessionCookie = request.cookies.get("better-auth.session_token");

  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");
  const isProtectedRoute = pathname.startsWith("/dashboard");

  // 2. Check if the cookie exists (Quick & Edge-compatible)
  if (isProtectedRoute && !sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (isAuthRoute && sessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};