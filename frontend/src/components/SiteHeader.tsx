import { Avatar, Button, Logo } from "@edutech/shared/ui";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { portal } from "@/lib/portal";

const nav = [
  { href: "/courses", label: "Courses" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#categories", label: "Categories" },
];

export async function SiteHeader() {
  const user = await portal.currentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="EduTech home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-brand-50 hover:text-brand-700">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-brand-50 [&::-webkit-details-marker]:hidden">
                <Avatar name={user.name} src={user.avatar_url} size="sm" />
                <span className="hidden max-w-32 truncate text-sm font-semibold text-ink sm:block">{user.name}</span>
                <svg viewBox="0 0 20 20" className="size-4 text-muted transition group-open:rotate-180" fill="currentColor" aria-hidden="true">
                  <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" />
                </svg>
              </summary>
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-card">
                <div className="border-b border-line px-4 py-3">
                  <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                {[
                  ["/profile", "My learning"],
                  ["/profile/bookings", "Seat bookings"],
                  ["/profile/orders", "Orders & payments"],
                  ["/profile/settings", "Account settings"],
                ].map(([href, label]) => (
                  <Link key={href} href={href!} className="block px-4 py-2 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700">
                    {label}
                  </Link>
                ))}
                <form action={logoutAction} className="border-t border-line">
                  <button type="submit" className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                    Sign out
                  </button>
                </form>
              </div>
            </details>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button href="/register" size="sm">
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
