import { Alert, ResetPasswordForm } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { resetPasswordAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { token, email } = await searchParams;
  const valid = typeof token === "string" && token.length <= 255 && typeof email === "string" && email.length <= 191;

  return (
    <AuthShell title="Set a new password">
      {valid ? (
        <ResetPasswordForm action={resetPasswordAction} token={token} email={email} />
      ) : (
        <Alert tone="error">
          This reset link is invalid. <Link href="/forgot-password" className="font-semibold underline">Request a new one</Link>.
        </Alert>
      )}
    </AuthShell>
  );
}
