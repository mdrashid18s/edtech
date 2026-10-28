import { AvatarForm, Card, CardBody, CardHeader, PageHeader, PasswordForm, ProfileForm } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { changePasswordAction, updateProfileAction, uploadAvatarAction } from "@/app/actions/auth";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Settings" };

/** Same shared forms as the student settings page, teacher variant. */
export default async function SettingsPage() {
  const { data: user } = await (await portal.api()).profile.get();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Your public mentor profile and account security." />
      <div className="space-y-6">
        <Card>
          <CardHeader title="Photo" description="Shown on your course pages." />
          <CardBody><AvatarForm action={uploadAvatarAction} user={user} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Mentor profile" description={`Signed in as ${user.email}`} />
          <CardBody><ProfileForm action={updateProfileAction} user={user} variant="teacher" /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Change password" />
          <CardBody><PasswordForm action={changePasswordAction} /></CardBody>
        </Card>
      </div>
    </div>
  );
}
