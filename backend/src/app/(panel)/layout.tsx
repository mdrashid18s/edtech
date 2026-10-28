import { Avatar, Logo } from "@edutech/shared/ui";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { SidebarNav } from "@/components/SidebarNav";
import { portal, siteUrl } from "@/lib/portal";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await portal.requireUser("/");

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center px-5">
          <Link href="/" aria-label="Dashboard home"><Logo suffix="Teacher" /></Link>
        </div>
        <SidebarNav />
        <div className="hidden border-t border-line p-4 lg:block">
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-brand-50 hover:text-brand-700">
            View website ↗
          </a>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-3 border-b border-line bg-white/80 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
          <Link href="/settings" className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-brand-50">
            <Avatar name={user.name} src={user.avatar_url} size="sm" />
            <span className="hidden text-sm font-semibold text-ink sm:block">{user.name}</span>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-red-50 hover:text-red-600">Sign out</button>
          </form>
        </header>
        <main className="px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
