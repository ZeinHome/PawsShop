import { NextResponse } from "next/server";

const LOCALE_HEADER = "x-pawsshop-locale";
const SUPPORTED_LOCALES = new Set(["uk", "ru"]);

export function proxy(request) {
  const [, routeLocale] =
    request.nextUrl.pathname.split("/");
  const locale = SUPPORTED_LOCALES.has(routeLocale)
    ? routeLocale
    : "uk";
  const requestHeaders = new Headers(request.headers);

  requestHeaders.set(LOCALE_HEADER, locale);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!api/|_next/|favicon.ico).*)"],
};
