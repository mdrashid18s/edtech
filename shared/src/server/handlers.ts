import "server-only";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "../types";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validation";
import { ActionRunner } from "./ActionRunner";
import type { Portal } from "./Portal";
import { safeRedirectPath } from "./security";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Auth form logic for BOTH apps. Each app's `"use server"` file creates one
 * instance with its own Portal and re-exports thin wrappers — the logic
 * itself exists only here.
 */
export class AuthActions {
  constructor(private readonly portal: Portal) {}

  async login(form: FormData): Promise<ActionState> {
    const parsed = ActionRunner.parse(loginSchema, form);
    if ("state" in parsed) return parsed.state;

    const result = await ActionRunner.run(form, async () => {
      const session = await (await this.portal.publicApi()).auth.login(parsed.data.email, parsed.data.password);
      await this.portal.session.set(session.token, session.expires_at);
    });
    if (!result.ok) return result;

    redirect(safeRedirectPath(form.get("next") as string | null, this.portal.options.homePath));
  }

  async register(form: FormData): Promise<ActionState> {
    const parsed = ActionRunner.parse(registerSchema, form);
    if ("state" in parsed) return parsed.state;

    const result = await ActionRunner.run(form, async () => {
      const session = await (await this.portal.publicApi()).auth.register(parsed.data);
      await this.portal.session.set(session.token, session.expires_at);
    });
    if (!result.ok) return result;

    redirect(safeRedirectPath(form.get("next") as string | null, this.portal.options.homePath));
  }

  /** Revokes the token on the API first, then drops the cookie. */
  async logout(): Promise<never> {
    if (await this.portal.session.token()) {
      await (await this.portal.api()).auth.logout().catch(() => undefined);
    }
    await this.portal.session.clear();
    redirect(this.portal.options.loginPath);
  }

  async forgotPassword(form: FormData): Promise<ActionState> {
    const parsed = ActionRunner.parse(forgotPasswordSchema, form);
    if ("state" in parsed) return parsed.state;

    return ActionRunner.run(form, async () => {
      const { message } = await (await this.portal.publicApi()).auth.forgotPassword(parsed.data.email);
      return { ok: true, message };
    });
  }

  async resetPassword(form: FormData): Promise<ActionState> {
    const parsed = ActionRunner.parse(resetPasswordSchema, form);
    if ("state" in parsed) return parsed.state;

    const result = await ActionRunner.run(form, async () => {
      await (await this.portal.publicApi()).auth.resetPassword(parsed.data);
    });
    if (!result.ok) return result;

    redirect(`${this.portal.options.loginPath}?reset=1`);
  }
}

/** Profile + password forms (student profile page and teacher settings page). */
export class ProfileActions {
  constructor(private readonly portal: Portal) {}

  async update(form: FormData): Promise<ActionState> {
    await this.portal.requireUser();
    const parsed = ActionRunner.parse(profileSchema, form);
    if ("state" in parsed) return parsed.state;

    return ActionRunner.run(form, async () => {
      await (await this.portal.api()).profile.update(parsed.data);
      refresh();
      return { ok: true, message: "Profile saved." };
    });
  }

  async changePassword(form: FormData): Promise<ActionState> {
    await this.portal.requireUser();
    const parsed = ActionRunner.parse(changePasswordSchema, form);
    if ("state" in parsed) return parsed.state;

    return ActionRunner.run(null, async () => {
      // The API revokes every token and returns a new one for this device.
      const session = await (await this.portal.api()).profile.changePassword(parsed.data);
      await this.portal.session.set(session.token, session.expires_at);
      return { ok: true, message: session.message };
    });
  }

  async uploadAvatar(form: FormData): Promise<ActionState> {
    await this.portal.requireUser();
    const file = form.get("image");
    const invalid = validateImage(file);
    if (invalid) return invalid;

    return ActionRunner.run(null, async () => {
      await (await this.portal.api()).profile.uploadAvatar(file as File);
      refresh();
      return { ok: true, message: "Photo updated." };
    });
  }
}

/** First-line check of an uploaded image (Laravel re-validates and re-encodes it). */
export function validateImage(file: FormDataEntryValue | null): ActionState | null {
  if (!(file instanceof File) || file.size === 0) return { ok: false, errors: { image: ["Choose an image."] } };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, errors: { image: ["Image must be 2 MB or smaller."] } };
  if (!IMAGE_TYPES.includes(file.type)) return { ok: false, errors: { image: ["Use a JPG, PNG or WEBP image."] } };
  return null;
}
