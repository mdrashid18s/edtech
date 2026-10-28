import { Logo } from "@edutech/shared/ui";
import type { ReactNode } from "react";

/** Split-screen auth layout for the teacher panel. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative [&_*]:text-white">
          <Logo suffix="Teacher" />
        </div>
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">Run your batches,<br />track every seat.</h2>
          <p className="mt-4 max-w-md text-brand-100">Create courses, open batches, watch bookings and payments arrive in real time, and follow every student&apos;s progress.</p>
        </div>
        <p className="relative text-xs text-brand-200">Authorised teachers only. All activity is logged.</p>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo suffix="Teacher" /></div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
