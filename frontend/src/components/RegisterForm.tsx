"use client";

import { Field, FormMessage, Input, PasswordFields, SubmitButton, useForm } from "@edutech/shared/ui";
import { registerAction } from "@/app/actions/auth";

export function RegisterForm({ next }: { next: string }) {
  const { state, formAction, error, value } = useForm(registerAction);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <Field label="Full name" name="name" error={error("name")} required>
        <Input name="name" autoComplete="name" maxLength={120} required defaultValue={value("name")} invalid={!!error("name")} />
      </Field>
      <Field label="Email address" name="email" error={error("email")} required>
        <Input name="email" type="email" autoComplete="email" maxLength={191} required defaultValue={value("email")} invalid={!!error("email")} />
      </Field>
      <Field label="Mobile number" name="phone" error={error("phone")} hint="Optional — used for batch updates.">
        <Input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={16} defaultValue={value("phone")} invalid={!!error("phone")} />
      </Field>
      <PasswordFields error={error} />
      <SubmitButton className="w-full" size="lg" pendingText="Creating account…">
        Create account
      </SubmitButton>
      <p className="text-center text-xs text-muted">By creating an account you agree to our terms and privacy policy.</p>
    </form>
  );
}
