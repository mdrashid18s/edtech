import { Logo } from "@edutech/shared/ui";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">
            Mentor-led courses in small batches. Pick a course, book your seat and learn with people who do this for a living.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink">Learn</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/courses" className="hover:text-brand-700">All courses</Link></li>
            <li><Link href="/courses?price=free" className="hover:text-brand-700">Free courses</Link></li>
            <li><Link href="/courses?mode=offline" className="hover:text-brand-700">Classroom batches</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/register" className="hover:text-brand-700">Create account</Link></li>
            <li><Link href="/login" className="hover:text-brand-700">Log in</Link></li>
            <li><Link href="/profile" className="hover:text-brand-700">My learning</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} EduTech. All rights reserved.</div>
    </footer>
  );
}
