import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hostHeader =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const hostname = hostHeader.split(":")[0].toLowerCase();

  if (hostname === "share.buildmates.in") {
    const rawSegment = request.nextUrl.pathname.replace(/^\/+|\/+$/g, "");
    const code = rawSegment
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 24);
    const target = code
      ? `https://buildmates.in/join?ref=${encodeURIComponent(code)}`
      : "https://buildmates.in/join";
    return NextResponse.redirect(target, 307);
  }

  if (["/admin", "/jobs", "/discussions", "/events"].includes(request.nextUrl.pathname)) {
    const page = request.nextUrl.clone();
    page.pathname = "/community" + page.pathname + ".html";
    return NextResponse.rewrite(page);
  }
  if (request.nextUrl.pathname === "/invite") {
    const target = request.nextUrl.clone();
    target.pathname = "/join";
    return NextResponse.redirect(target, 307);
  }
  if (request.nextUrl.pathname === "/") {
    const home = request.nextUrl.clone();
    home.pathname = "/community/index.html";
    return NextResponse.rewrite(home);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|opengraph-image|twitter-image|icon.jpg|.*\\..*).*)",
  ],
};
