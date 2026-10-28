import "server-only";
import { cookies } from "next/headers";
import type { PortalName } from "../types";
import { sessionCookieName } from "./security";

const isProd = process.env.NODE_ENV === "production";

/**
 * Stores the Sanctum token in an httpOnly cookie.
 *
 * - httpOnly: JavaScript (and therefore XSS) can never read the token.
 * - Secure + `__Host-` prefix in production: HTTPS only, bound to this exact
 *   host, cannot be set by a sub-domain (cookie tossing).
 * - SameSite=Lax: not sent on cross-site POSTs (CSRF); Server Actions also
 *   verify the Origin header.
 * - Each portal has its own cookie name, so the two apps never share a session.
 */
export class SessionCookie {
  readonly name: string;

  constructor(portal: PortalName) {
    this.name = sessionCookieName(portal);
  }

  async token(): Promise<string | null> {
    const value = (await cookies()).get(this.name)?.value;
    // Sanctum tokens look like "<id>|<prefix><random>"; anything else is junk.
    return value && /^\d+\|[A-Za-z0-9_]{20,120}$/.test(value) ? value : null;
  }

  async set(token: string, expiresAt: string): Promise<void> {
    (await cookies()).set(this.name, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      expires: new Date(expiresAt),
      priority: "high",
    });
  }

  async clear(): Promise<void> {
    (await cookies()).delete({ name: this.name, path: "/", secure: isProd, httpOnly: true, sameSite: "lax" });
  }
}
