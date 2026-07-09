import { NextResponse, NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const isAuthenticated = !!accessToken || !!refreshToken;

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/seller/auth")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/user/auth")) {
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    const loginPath = pathname.startsWith("/seller") ? "/seller/auth/signin" : "/user/auth/signin";
    const loginUrl = new URL(loginPath, request.url);

    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/user/cart/:path*",
    "/user/profile/:path*",
    "/user/wishlist/:path*",
    "/seller/:path*",
    "/auctions/:path*",
    ],
};
