import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiClient, ApiError } from "../api/ApiClient";
import { EduTechApi } from "../api/EduTechApi";
import type { PortalName, Role, User } from "../types";
import { SessionCookie } from "./SessionCookie";
import { safeRedirectPath } from "./security";

export interface PortalOptions {
  name: PortalName;
  /** The only role allowed to use this app. */
  role: Role;
  loginPath: string;
  /** Where a signed-in user lands. */
  homePath: string;
}

/**
 * Everything an app needs to talk to the API on behalf of the current
 * request: config, session cookie, authenticated client and auth guard.
 * Each app creates ONE instance with its own parameters (src/lib/portal.ts).
 */
export class Portal {
  readonly session: SessionCookie;

  constructor(readonly options: PortalOptions) {
    this.session = new SessionCookie(options.name);
  }

  /** API client for this request — authenticated when a session cookie exists. */
  async api(): Promise<EduTechApi> {
    return new EduTechApi(await this.client(await this.session.token()));
  }

  /** Anonymous client (login, register, public catalogue). */
  async publicApi(): Promise<EduTechApi> {
    return new EduTechApi(await this.client(null));
  }

  /** Signed-in user or null. Memoised per request, so layouts and pages share one API call. */
  readonly currentUser = cache(async (): Promise<User | null> => {
    const token = await this.session.token();
    if (!token) return null;

    try {
      const { data } = await (await this.api()).auth.me();
      return data.role === this.options.role ? data : null;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
      throw error;
    }
  });

  /** Use at the top of protected pages; redirects guests to the login page. */
  async requireUser(returnTo?: string): Promise<User> {
    const user = await this.currentUser();
    if (!user) {
      const next = returnTo ? `?next=${encodeURIComponent(safeRedirectPath(returnTo, this.options.homePath))}` : "";
      redirect(`${this.options.loginPath}${next}`);
    }
    return user;
  }

  private async client(token: string | null): Promise<ApiClient> {
    const h = await headers();
    return new ApiClient({
      baseUrl: Portal.env("API_URL"),
      clientKey: Portal.env("API_CLIENT_KEY"),
      token,
      forwardedFor: Portal.clientIp(h.get("x-forwarded-for")),
      userAgent: h.get("user-agent"),
    });
  }

  /**
   * Right-most X-Forwarded-For entry = the address seen by the proxy closest
   * to us. Left-most entries can be forged by the client, so they are ignored.
   * In production run Next behind nginx (proxy_set_header X-Forwarded-For $remote_addr).
   */
  private static clientIp(header: string | null): string | null {
    const ip = header?.split(",").map((part) => part.trim()).filter(Boolean).at(-1) ?? null;
    return ip && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : null;
  }

  private static env(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Missing required environment variable ${name}.`);
    return value;
  }
}
