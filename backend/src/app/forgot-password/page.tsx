import { ForgotPasswordForm } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { forgotPasswordAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset your password" subtitle="We will email you a secure reset link.">
      <ForgotPasswordForm action={forgotPasswordAction} backHref="/login" />
    </AuthShell>
  );
}
