import type { ListQuery } from "../types";

export interface ApiClientOptions {
  /** e.g. http://127.0.0.1:8010/api/v1 */
  baseUrl: string;
  /** Server-only secret identifying the calling portal (X-Client-Key). */
  clientKey: string;
  /** Sanctum bearer token of the signed-in user, if any. */
  token?: string | null;
  /** Real browser IP, forwarded so Laravel rate-limits per user, not per Next server. */
  forwardedFor?: string | null;
  userAgent?: string | null;
  timeoutMs?: number;
}

export interface RequestOptions {
  query?: ListQuery | Record<string, unknown>;
  body?: unknown;
  form?: FormData;
  /** Next.js data cache: seconds to keep a PUBLIC response. Never set for user data. */
  revalidate?: number;
  tags?: string[];
}

/** Error thrown for every non-2xx response; carries Laravel's error payload. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string = "error",
    public readonly errors: Record<string, string[]> = {},
    public readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get isUnauthenticated(): boolean {
    return this.status === 401;
  }

  get isValidation(): boolean {
    return this.status === 422 && Object.keys(this.errors).length > 0;
  }
}

/**
 * The single HTTP client used by both apps to talk to the Laravel API.
 * It only ever runs on the Next.js server: the client key and the user's
 * token are never sent to the browser.
 */
export class ApiClient {
  constructor(private readonly options: ApiClientOptions) {}

  /** Same client, different user token (immutable). */
  withToken(token: string | null): ApiClient {
    return new ApiClient({ ...this.options, token });
  }

  get hasToken(): boolean {
    return Boolean(this.options.token);
  }

  get<T>(path: string, query?: RequestOptions["query"], extra: Omit<RequestOptions, "query" | "body" | "form"> = {}): Promise<T> {
    return this.request<T>("GET", path, { ...extra, query });
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, { body });
  }

  put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", path, { body });
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PATCH", path, { body });
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }

  upload<T>(path: string, form: FormData): Promise<T> {
    return this.request<T>("POST", path, { form });
  }

  async request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "X-Client-Key": this.options.clientKey,
    };
    if (this.options.token) headers.Authorization = `Bearer ${this.options.token}`;
    if (this.options.forwardedFor) headers["X-Forwarded-For"] = this.options.forwardedFor;
    if (this.options.userAgent) headers["User-Agent"] = this.options.userAgent.slice(0, 250);

    let body: BodyInit | undefined;
    if (opts.form) {
      body = opts.form;
    } else if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(opts.body);
    }

    // Only anonymous GETs may use the shared data cache; anything with a token is per-user.
    const cacheable = method === "GET" && !this.options.token && opts.revalidate !== undefined;

    const res = await fetch(this.url(path, opts.query), {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(this.options.timeoutMs ?? 15_000),
      ...(cacheable ? { next: { revalidate: opts.revalidate, tags: opts.tags } } : { cache: "no-store" as const }),
    });

    const payload = await this.parse(res);

    if (!res.ok) {
      const data = (payload ?? {}) as { message?: string; code?: string; errors?: Record<string, string[]>; retry_after?: number };
      throw new ApiError(
        data.message ?? `Request failed (${res.status})`,
        res.status,
        data.code,
        data.errors ?? {},
        data.retry_after,
      );
    }

    return payload as T;
  }

  private url(path: string, query?: RequestOptions["query"]): string {
    const url = new URL(this.options.baseUrl.replace(/\/$/, "") + path);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, typeof value === "boolean" ? (value ? "1" : "0") : String(value));
    }
    return url.toString();
  }

  private async parse(res: Response): Promise<unknown> {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return { message: res.ok ? "Invalid response from server." : `Request failed (${res.status})` };
    }
  }
}

/** Encodes a path segment so user-influenced ids can never alter the URL path. */
export const seg = (value: string | number): string => encodeURIComponent(String(value));
