import type { ReactNode } from "react";
import { Formatter } from "../format/Formatter";
import { cn } from "./cn";

const tones = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  blue: "bg-brand-50 text-brand-700 ring-brand-600/20",
  gray: "bg-slate-100 text-slate-600 ring-slate-500/20",
  orange: "bg-accent-50 text-accent-600 ring-accent-500/20",
};

export type BadgeTone = keyof typeof tones;

export function Badge({ tone = "gray", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Every status enum of the API maps to one colour, used identically in both apps. */
const statusTones: Record<string, BadgeTone> = {
  published: "green",
  paid: "green",
  confirmed: "green",
  active: "green",
  captured: "green",
  completed: "blue",
  ongoing: "blue",
  upcoming: "blue",
  draft: "gray",
  archived: "gray",
  held: "amber",
  pending: "amber",
  refund_pending: "orange",
  refunded: "gray",
  expired: "gray",
  cancelled: "red",
  failed: "red",
  suspended: "red",
};

const statusLabels: Record<string, string> = {
  held: "Seat held",
  refund_pending: "Refund pending",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTones[status] ?? "gray"}>{statusLabels[status] ?? Formatter.label(status)}</Badge>;
}
