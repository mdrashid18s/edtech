import { Formatter } from "../format/Formatter";
import { cn } from "./cn";

export function Logo({ suffix, className }: { suffix?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-bold tracking-tight text-ink", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M22 10 12 5 2 10l10 5 10-5Z" />
          <path d="M6 12v5c0 1 2.7 3 6 3s6-2 6-3v-5" />
        </svg>
      </span>
      <span className="text-lg">
        Edu<span className="text-brand-600">Tech</span>
        {suffix && <span className="ml-1.5 align-middle text-xs font-semibold uppercase tracking-wider text-muted">{suffix}</span>}
      </span>
    </span>
  );
}

export function Avatar({ name, src, size = "md" }: { name: string; src?: string | null; size?: "sm" | "md" | "lg" }) {
  const dim = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-lg" }[size];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- user uploads are served by the API host
    return <img src={src} alt="" className={cn(dim, "rounded-full object-cover ring-2 ring-white")} />;
  }
  return (
    <span className={cn(dim, "grid place-items-center rounded-full bg-brand-100 font-semibold text-brand-700 ring-2 ring-white")} aria-hidden="true">
      {Formatter.initials(name)}
    </span>
  );
}

const gradients = [
  "from-brand-500 to-violet-600",
  "from-sky-500 to-brand-600",
  "from-emerald-500 to-teal-600",
  "from-accent-500 to-rose-500",
  "from-fuchsia-500 to-brand-600",
  "from-amber-500 to-accent-600",
];

/** Course image, or a deterministic gradient tile when no thumbnail is uploaded. */
export function CourseThumb({ title, src, className }: { title: string; src?: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- thumbnails are served by the API host
    return <img src={src} alt="" className={cn("h-full w-full object-cover", className)} />;
  }
  const hash = [...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <div className={cn("relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-br", gradients[hash % gradients.length], className)}>
      <div className="absolute -right-6 -top-6 size-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-4 size-32 rounded-full bg-white/10" />
      <span className="relative text-3xl font-extrabold tracking-tight text-white/90">{Formatter.initials(title)}</span>
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-brand-50", className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700" style={{ width: `${pct}%` }} />
    </div>
  );
}
