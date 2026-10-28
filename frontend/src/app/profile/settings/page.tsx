import { AvatarForm, Card, CardBody, CardHeader, PageHeader, PasswordForm, ProfileForm, buttonClass } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { changePasswordAction, logoutEverywhereAction, updateProfileAction, uploadAvatarAction } from "@/app/actions/auth";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const { data: user } = await (await portal.api()).profile.get();

  return (
    <>
      <PageHeader title="Account settings" description="Manage your personal details and security." />
      <div className="space-y-6">
        <Card>
          <CardHeader title="Profile photo" />
          <CardBody><AvatarForm action={uploadAvatarAction} user={user} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Personal details" description={`Signed in as ${user.email}`} />
          <CardBody><ProfileForm action={updateProfileAction} user={user} variant="student" /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Change password" />
          <CardBody><PasswordForm action={changePasswordAction} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Sessions" description="Signed in on a shared or lost device? Sign out everywhere." />
          <CardBody>
            <form action={logoutEverywhereAction}>
              <button type="submit" className={buttonClass("outline", "md", "text-red-600 hover:border-red-300 hover:text-red-700")}>
                Sign out of all devices
              </button>
            </form>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
