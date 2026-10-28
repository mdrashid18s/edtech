import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { ApiError } from "../api/ApiClient";
import type { ActionState } from "../types";
import { fieldErrors } from "../validation";

const SECRET_FIELDS = /password|token|signature|secret/i;

/**
 * Wraps every Server Action in both apps:
 *  - validates FormData with a shared zod schema;
 *  - maps Laravel errors (422 field errors, 429, business rules) to ActionState;
 *  - never leaks internals: unexpected errors become a generic message;
 *  - lets Next.js redirect()/notFound() pass through.
 */
export class ActionRunner {
  static formValues(form: FormData): Record<string, string> {
    const values: Record<string, string> = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string" && !key.startsWith("$") && !SECRET_FIELDS.test(key)) values[key] = value;
    }
    return values;
  }

  static parse<S extends z.ZodType>(schema: S, form: FormData): { data: z.infer<S> } | { state: ActionState } {
    const values = this.formValues(form);
    const raw: Record<string, FormDataEntryValue> = {};
    for (const [key, value] of form.entries()) if (!key.startsWith("$")) raw[key] = value;

    const result = schema.safeParse(raw);
    if (!result.success) {
      return { state: { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(result.error), values } };
    }
    return { data: result.data };
  }

  static async run(form: FormData | null, fn: () => Promise<ActionState | void>): Promise<ActionState> {
    const values = form ? this.formValues(form) : undefined;
    try {
      return (await fn()) ?? { ok: true };
    } catch (error) {
      unstable_rethrow(error);
      return { ...this.fromError(error), values };
    }
  }

  static fromError(error: unknown): ActionState {
    if (error instanceof ApiError) {
      if (error.isValidation) return { ok: false, message: "Please fix the highlighted fields.", errors: error.errors };
      if (error.status === 401) return { ok: false, message: "Your session has expired. Please sign in again." };
      if (error.status === 429) return { ok: false, message: error.message || "Too many attempts. Please wait and try again." };
      if (error.status >= 500) return { ok: false, message: "Something went wrong on our side. Please try again." };
      return { ok: false, message: error.message };
    }
    console.error("[action] unexpected error", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
