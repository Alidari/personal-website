import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySession } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Only protect /admin routes, ignore /admin/login and static files
  if (path.startsWith("/admin") && path !== "/admin/login") {
    const sessionCookie = request.cookies.get("admin-session")?.value;

    if (!sessionCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      // Pass the original destination as a redirect query param
      loginUrl.searchParams.set("from", path);
      return NextResponse.redirect(loginUrl);
    }

    const session = await verifySession(sessionCookie);
    if (!session) {
      const response = NextResponse.redirect(new URL("/admin/login", request.url));
      // Invalidate the corrupt/expired cookie
      response.cookies.delete("admin-session");
      return response;
    }
  }

  // Redirect authenticated users trying to access login
  if (path === "/admin/login") {
    const sessionCookie = request.cookies.get("admin-session")?.value;
    if (sessionCookie) {
      const session = await verifySession(sessionCookie);
      if (session) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/admin/login"],
};
