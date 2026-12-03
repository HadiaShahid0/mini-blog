import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export function proxy(request) {
  const token = request.cookies.get("token")?.value;

  const pathname = request.nextUrl.pathname;
  let user = null;
  if (token) {
    try {
      user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      console.error("Invalid or expired token:", error.message);
      // Clear invalid token
      const response = NextResponse.redirect(new URL("/login", request.url));

      response.cookies.delete("token");

      return response;
    }
  }

  const isLoggedIn = Boolean(user);
  const role = user?.role;

  const authRoutes = ["/login", "/register"];
  const isAuthRoute = authRoutes.includes(pathname);

  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const isReaderRoute =
    pathname === "/" ||
    pathname === "/about" ||
    pathname.startsWith("/about/") ||
    pathname === "/blogs" ||
    pathname.startsWith("/blogs/");
  if (isDashboardRoute && !isLoggedIn)
    return NextResponse.redirect(new URL("/login", request.url));

  if (isDashboardRoute && role !== "publisher")
    return NextResponse.redirect(new URL("/", request.url));

  if (isReaderRoute && isLoggedIn && role === "publisher")
    return NextResponse.redirect(new URL("/dashboard", request.url));

  if (isAuthRoute && isLoggedIn) {
    const redirectUrl = role === "publisher" ? "/dashboard" : "/";
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/about/:path*",
    "/blogs/:path*",
    "/dashboard/:path*",
    "/login",
    "/register",
  ],
};
