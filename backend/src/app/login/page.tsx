import { safeRedirectPath } from "@edutech/shared/security";
import { Alert, LoginForm } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/AuthShell";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = safeRedirectPath(sp.next, "/");

  if (await portal.currentUser()) redirect(next);

  return (
    <AuthShell title="Teacher sign in" subtitle="Use the account provided by your EduTech administrator.">
      {sp.reset && <Alert tone="success" className="mb-5">Password updated. Please sign in.</Alert>}
      <LoginForm action={loginAction} next={next} forgotHref="/forgot-password" />
    </AuthShell>
  );
}
