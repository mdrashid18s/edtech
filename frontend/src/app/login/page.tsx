import { safeRedirectPath } from "@edutech/shared/security";
import { Alert, LoginForm } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/AuthShell";
import { adminUrl, portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = safeRedirectPath(sp.next, "/profile");

  if (await portal.currentUser()) redirect(next);

  return (
    <AuthShell title="Welcome back" subtitle="Log in to book seats and track your courses.">
      {sp.reset && <Alert tone="success" className="mb-5">Password updated. Please log in with your new password.</Alert>}
      <LoginForm
        action={loginAction}
        next={next}
        forgotHref="/forgot-password"
        submitLabel="Log in"
        footer={
          <div className="space-y-3 border-t border-line pt-5 text-center text-sm text-muted">
            <p>
              New to EduTech?{" "}
              <Link href={`/register${sp.next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-600 hover:text-brand-700">
                Create an account
              </Link>
            </p>
            <p className="text-xs">
              Teacher? <a href={`${adminUrl}/login`} className="font-medium text-brand-600 hover:text-brand-700">Sign in to the dashboard →</a>
            </p>
          </div>
        }
      />
    </AuthShell>
  );
}
