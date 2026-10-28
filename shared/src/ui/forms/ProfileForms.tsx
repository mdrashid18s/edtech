"use client";

import type { User } from "../../types";
import { FormMessage } from "../Alert";
import { Field, Input, Select, Textarea } from "../Field";
import { Avatar } from "../Media";
import { SubmitButton } from "../SubmitButton";
import { PasswordFields } from "./AuthForms";
import { useForm, type FormAction } from "./useForm";

/**
 * Profile editor for both roles. `variant` decides which fields show:
 * teachers get headline/bio (shown on course pages), students get
 * personal/address details.
 */
export function ProfileForm({ action, user, variant }: { action: FormAction; user: User; variant: "student" | "teacher" }) {
  const { state, formAction, error, value } = useForm(action);
  const p = user.profile;
  const f = (name: string, fallback?: string | null) => ({ name, defaultValue: value(name, fallback), invalid: !!error(name) });

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={error("name")} required>
          <Input {...f("name", user.name)} autoComplete="name" maxLength={120} required />
        </Field>
        <Field label="Phone" name="phone" error={error("phone")}>
          <Input {...f("phone", user.phone)} type="tel" autoComplete="tel" inputMode="tel" maxLength={16} />
        </Field>
      </div>

      {variant === "teacher" ? (
        <>
          <Field label="Headline" name="headline" error={error("headline")} hint="Shown under your name on course pages.">
            <Input {...f("headline", p?.headline)} maxLength={160} />
          </Field>
          <Field label="Bio" name="bio" error={error("bio")}>
            <Textarea {...f("bio", p?.bio)} maxLength={2000} rows={5} />
          </Field>
        </>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Date of birth" name="date_of_birth" error={error("date_of_birth")}>
              <Input {...f("date_of_birth", p?.date_of_birth)} type="date" />
            </Field>
            <Field label="Gender" name="gender" error={error("gender")}>
              <Select {...f("gender", p?.gender)}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Qualification" name="qualification" error={error("qualification")}>
              <Input {...f("qualification", p?.qualification)} maxLength={120} placeholder="e.g. B.Tech" />
            </Field>
          </div>
          <Field label="Address" name="address_line" error={error("address_line")}>
            <Input {...f("address_line", p?.address_line)} autoComplete="street-address" maxLength={191} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-4">
            <Field label="City" name="city" error={error("city")}>
              <Input {...f("city", p?.city)} autoComplete="address-level2" maxLength={80} />
            </Field>
            <Field label="State" name="state" error={error("state")}>
              <Input {...f("state", p?.state)} autoComplete="address-level1" maxLength={80} />
            </Field>
            <Field label="Country" name="country" error={error("country")}>
              <Input {...f("country", p?.country)} autoComplete="country" maxLength={2} placeholder="IN" />
            </Field>
            <Field label="PIN code" name="postal_code" error={error("postal_code")}>
              <Input {...f("postal_code", p?.postal_code)} autoComplete="postal-code" maxLength={12} />
            </Field>
          </div>
        </>
      )}

      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm({ action }: { action: FormAction }) {
  const { state, formAction, error } = useForm(action);
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field label="Current password" name="current_password" error={error("current_password")} required>
        <Input name="current_password" type="password" autoComplete="current-password" maxLength={128} required invalid={!!error("current_password")} />
      </Field>
      <PasswordFields error={error} label="New password" />
      <p className="text-xs text-muted">Changing your password signs you out on every other device.</p>
      <div className="flex justify-end">
        <SubmitButton pendingText="Updating…">Update password</SubmitButton>
      </div>
    </form>
  );
}

export function AvatarForm({ action, user }: { action: FormAction; user: User }) {
  const { state, formAction, error } = useForm(action);
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-4">
      <Avatar name={user.name} src={user.avatar_url} size="lg" />
      <div className="flex-1 space-y-2">
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
        {error("image") ? <p className="text-xs font-medium text-red-600">{error("image")![0]}</p> : <p className="text-xs text-muted">JPG, PNG or WEBP · max 2 MB</p>}
        {state.message && <p className={state.ok ? "text-xs text-emerald-600" : "text-xs text-red-600"}>{state.message}</p>}
      </div>
      <SubmitButton variant="outline" size="sm" pendingText="Uploading…">
        Upload
      </SubmitButton>
    </form>
  );
}
