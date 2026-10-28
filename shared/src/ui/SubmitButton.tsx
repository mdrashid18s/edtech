"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./Button";
import { Spinner } from "./Spinner";

type Props = Omit<ComponentProps<"button">, "type" | "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  pendingText?: string;
};

/** Submit button that disables itself while its form's Server Action runs (no double submit). */
export function SubmitButton({ variant, size, className, pendingText, children, disabled, ...rest }: Props) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" {...rest} disabled={pending || disabled} aria-busy={pending} className={buttonClass(variant, size, className)}>
      {pending && <Spinner />}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}
