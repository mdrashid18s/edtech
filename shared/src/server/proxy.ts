import { NextResponse, type NextRequest } from "next/server";
import type { PortalName } from "../types";
import { buildCsp, safeRedirectPath, sessionCookieName, type CspOptions } from "./security";

export interface SecurityProxyOptions extends Omit<CspOptions, "nonce" | "isDev"> {
  portal: PortalName;
  /** Paths that need a session; guests are sent to loginPath?next=… */
  protectedPaths: (path: string) => boolean;
  loginPath: string;
}

/**
 * Factory for each app's proxy.ts (Next 16's replacement for middleware).
 * Same function for both apps — only the options differ.
 *
 *  1. Fresh CSP nonce per request (Next applies it to its own scripts).
 *  2. Cheap guest redirect for protected pages (the real check is the API).
 */
export function createSecurityProxy(options: SecurityProxyOptions) {
  const isDev = process.env.NODE_ENV !== "production";
  const cookieName = sessionCookieName(options.portal);

  return function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    if (options.protectedPaths(pathname) && !request.cookies.has(cookieName)) {
      const login = new URL(options.loginPath, request.url);
      login.searchParams.set("next", safeRedirectPath(pathname + search, "/"));
      return NextResponse.redirect(login);
    }

    const nonce = btoa(crypto.randomUUID());
    const csp = buildCsp({ ...options, nonce, isDev });

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set("Content-Security-Policy", csp);
    return response;
  };
}
