"use client";

import { useActionState } from "react";
import type { ActionState } from "../../types";

export type FormAction = (state: ActionState, form: FormData) => Promise<ActionState>;

const initial: ActionState = { ok: false };

/**
 * useActionState + helpers to read a field's error and previous value.
 * React 19 resets forms after an action, so `value()` refills them on error.
 */
export function useForm(action: FormAction) {
  const [state, formAction, pending] = useActionState(action, initial);
  return {
    state,
    formAction,
    pending,
    error: (name: string) => state.errors?.[name],
    value: (name: string, fallback?: string | null) => state.values?.[name] ?? fallback ?? "",
  };
}
