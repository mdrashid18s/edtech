import { Avatar } from "@edutech/shared/ui";
import { ProfileNav } from "@/components/ProfileNav";
import { portal } from "@/lib/portal";

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const user = await portal.requireUser("/profile");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="space-y-4">
          <div className="flex items-center gap-3 rounded-card border border-line bg-white p-4 shadow-card">
            <Avatar name={user.name} src={user.avatar_url} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <ProfileNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
