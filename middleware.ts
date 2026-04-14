import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get(
    process.env.NODE_ENV === "production" ? "__Secure-authjs.session-token" : "authjs.session-token"
  );
  const path = req.nextUrl.pathname;

  // Protect /dashboard
  if (path.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    // Deep role checks are handled inside specific pages or API routes for simplicity,
    // though evidence specifically can be blocked here if token had easy role decode 
    // (JWT decode is complex in edge wrapper without specific setup)
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/incidents/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico).*)"
  ]
};
