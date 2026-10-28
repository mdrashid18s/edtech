import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

const control =
  "block w-full rounded-xl border bg-surface px-3.5 text-sm text-ink placeholder:text-muted/70 transition " +
  "focus:outline-none focus:ring-4 focus:ring-brand-100 focus:border-brand-500 disabled:bg-canvas disabled:text-muted";

const stateClass = (invalid?: boolean) => (invalid ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-line");

interface FieldProps {
  label: string;
  name: string;
  error?: string[];
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + error/hint, wired for screen readers (aria-describedby). */
export function Field({ label, name, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={name} className="block text-sm font-medium text-ink-soft">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error?.length ? (
        <p id={`${name}-error`} className="text-xs font-medium text-red-600">
          {error[0]}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type ControlProps = { invalid?: boolean };

export function Input({ invalid, className, ...props }: ComponentProps<"input"> & ControlProps) {
  return (
    <input
      id={props.id ?? props.name}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.name}-error` : undefined}
      {...props}
      className={cn(control, "h-11", stateClass(invalid), className)}
    />
  );
}

export function Textarea({ invalid, className, ...props }: ComponentProps<"textarea"> & ControlProps) {
  return (
    <textarea
      id={props.id ?? props.name}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.name}-error` : undefined}
      {...props}
      className={cn(control, "min-h-28 py-3", stateClass(invalid), className)}
    />
  );
}

export function Select({ invalid, className, children, ...props }: ComponentProps<"select"> & ControlProps) {
  return (
    <select
      id={props.id ?? props.name}
      aria-invalid={invalid || undefined}
      {...props}
      className={cn(control, "h-11 pr-8", stateClass(invalid), className)}
    >
      {children}
    </select>
  );
}
