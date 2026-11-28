import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Read auth token cookie (Auth.js / NextAuth standard cookies)
  const token =
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value ||
    req.cookies.get("next-auth.session-token")?.value;

  const isAuthPage = pathname.startsWith("/masuk") || pathname.startsWith("/daftar");
  const isDashboardPage = pathname.startsWith("/dashboard");
  const isBuyerPage =
    pathname.startsWith("/keranjang") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/pesanan");

  // 1. Unauthenticated trying to access protected dashboard or buyer checkout
  if (!token && (isDashboardPage || isBuyerPage)) {
    const loginUrl = new URL("/masuk", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated user visiting /masuk or /daftar -> redirect
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export default proxy;
