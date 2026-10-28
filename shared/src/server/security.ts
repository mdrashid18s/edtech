/**
 * Security helpers that work in any runtime (also used by proxy.ts).
 */

import type { PortalName } from "../types";

/**
 * Session cookie name per portal. `__Host-` in production: Secure, host-only,
 * path=/ — a sub-domain can't plant or overwrite it (cookie tossing).
 */
export function sessionCookieName(portal: PortalName): string {
  return `${process.env.NODE_ENV === "production" ? "__Host-" : ""}edt_${portal}_session`;
}

/**
 * Only same-site relative paths are allowed as post-login redirects
 * (prevents open redirects like ?next=https://evil.com or //evil.com).
 */
export function safeRedirectPath(target: string | null | undefined, fallback: string): string {
  if (!target || typeof target !== "string") return fallback;
  if (!target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\\]/.test(target)) return fallback;
  try {
    const url = new URL(target, "http://localhost");
    return url.host === "localhost" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}

export interface CspOptions {
  nonce: string;
  isDev: boolean;
  scriptSrc?: string[];
  connectSrc?: string[];
  frameSrc?: string[];
  imgSrc?: string[];
}

/**
 * Strict nonce-based Content-Security-Policy. Only scripts carrying this
 * request's nonce (and what they load, via 'strict-dynamic') can run, so an
 * injected <script> or inline handler is blocked even if XSS slips through.
 */
export function buildCsp({ nonce, isDev, scriptSrc = [], connectSrc = [], frameSrc = [], imgSrc = [] }: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...scriptSrc, ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...imgSrc],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", ...connectSrc, ...(isDev ? ["ws:", "wss:"] : [])],
    "frame-src": frameSrc.length ? frameSrc : ["'none'"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
  };

  const policy = Object.entries(directives).map(([key, values]) => `${key} ${values.join(" ")}`);
  if (!isDev) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

/** Headers added to every response (pages and static files) by next.config.ts. */
export const staticSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(self \"https://checkout.razorpay.com\")" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];
