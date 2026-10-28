"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FormMessage } from "../Alert";
import { Field, Input } from "../Field";
import { SubmitButton } from "../SubmitButton";
import { useForm, type FormAction } from "./useForm";

interface LoginFormProps {
  action: FormAction;
  /** Validated post-login path (from ?next=). */
  next?: string;
  forgotHref: string;
  footer?: ReactNode;
  submitLabel?: string;
}

/** Login form used by the student site and the teacher admin panel. */
export function LoginForm({ action, next, forgotHref, footer, submitLabel = "Sign in" }: LoginFormProps) {
  const { state, formAction, error, value } = useForm(action);
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email address" name="email" error={error("email")} required>
        <Input name="email" type="email" autoComplete="email" inputMode="email" maxLength={191} required defaultValue={value("email")} invalid={!!error("email")} />
      </Field>
      <Field label="Password" name="password" error={error("password")} required>
        <Input name="password" type="password" autoComplete="current-password" maxLength={128} required invalid={!!error("password")} />
      </Field>
      <div className="flex justify-end">
        <Link href={forgotHref} className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Forgot password?
        </Link>
      </div>
      <SubmitButton className="w-full" size="lg" pendingText="Signing in…">
        {submitLabel}
      </SubmitButton>
      {footer}
    </form>
  );
}

export function ForgotPasswordForm({ action, backHref }: { action: FormAction; backHref: string }) {
  const { state, formAction, error, value } = useForm(action);
  if (state.ok) {
    return (
      <div className="space-y-5">
        <FormMessage state={state} />
        <Link href={backHref} className="block text-center text-sm font-medium text-brand-600">
          ← Back to sign in
        </Link>
      </div>
    );
  }
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field label="Email address" name="email" error={error("email")} required>
        <Input name="email" type="email" autoComplete="email" maxLength={191} required defaultValue={value("email")} invalid={!!error("email")} />
      </Field>
      <SubmitButton className="w-full" size="lg" pendingText="Sending…">
        Send reset link
      </SubmitButton>
      <Link href={backHref} className="block text-center text-sm font-medium text-brand-600">
        ← Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ action, token, email }: { action: FormAction; token: string; email: string }) {
  const { state, formAction, error } = useForm(action);
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="email" value={email} />
      <PasswordFields error={error} />
      <SubmitButton className="w-full" size="lg" pendingText="Saving…">
        Set new password
      </SubmitButton>
    </form>
  );
}

/** New password + confirmation pair (register, reset, change password). */
export function PasswordFields({ error, label = "Password" }: { error: (name: string) => string[] | undefined; label?: string }) {
  return (
    <>
      <Field label={label} name="password" error={error("password")} hint="At least 8 characters with upper & lower case, a number and a symbol." required>
        <Input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required invalid={!!error("password")} />
      </Field>
      <Field label="Confirm password" name="password_confirmation" error={error("password_confirmation")} required>
        <Input name="password_confirmation" type="password" autoComplete="new-password" maxLength={128} required invalid={!!error("password_confirmation")} />
      </Field>
    </>
  );
}
