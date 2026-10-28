import Link from "next/link";
import type { PaginationMeta } from "../types";
import { cn } from "./cn";

interface Props {
  meta: PaginationMeta;
  basePath: string;
  /** Current query string values (filters are preserved across pages). */
  params?: Record<string, string | string[] | undefined>;
}

export function Pagination({ meta, basePath, params = {} }: Props) {
  if (meta.last_page <= 1) return null;

  const href = (page: number) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === "string" && value && key !== "page") qs.set(key, value);
    }
    if (page > 1) qs.set("page", String(page));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const pages = Array.from({ length: meta.last_page }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.last_page || Math.abs(p - meta.current_page) <= 1,
  );

  const item = "grid h-9 min-w-9 place-items-center rounded-lg px-3 text-sm font-medium transition";

  return (
    <nav className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="text-sm text-muted">
        Showing {meta.from}–{meta.to} of {meta.total}
      </p>
      <div className="flex items-center gap-1">
        {meta.current_page > 1 && (
          <Link href={href(meta.current_page - 1)} className={cn(item, "text-ink-soft hover:bg-brand-50")} aria-label="Previous page">
            ‹
          </Link>
        )}
        {pages.map((p, i) => (
          <span key={p} className="flex items-center gap-1">
            {i > 0 && p - pages[i - 1]! > 1 && <span className="px-1 text-muted">…</span>}
            <Link
              href={href(p)}
              aria-current={p === meta.current_page ? "page" : undefined}
              className={cn(item, p === meta.current_page ? "bg-brand-600 text-white" : "text-ink-soft hover:bg-brand-50")}
            >
              {p}
            </Link>
          </span>
        ))}
        {meta.current_page < meta.last_page && (
          <Link href={href(meta.current_page + 1)} className={cn(item, "text-ink-soft hover:bg-brand-50")} aria-label="Next page">
            ›
          </Link>
        )}
      </div>
    </nav>
  );
}
