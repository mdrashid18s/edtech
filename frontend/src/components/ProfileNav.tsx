"use client";

import { cn } from "@edutech/shared/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/profile", label: "My learning" },
  { href: "/profile/bookings", label: "Seat bookings" },
  { href: "/profile/orders", label: "Orders & payments" },
  { href: "/profile/settings", label: "Account settings" },
];

export function ProfileNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-card border border-line bg-white p-2 shadow-card lg:flex-col" aria-label="Profile">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition",
              active ? "bg-brand-600 text-white" : "text-ink-soft hover:bg-brand-50 hover:text-brand-700",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
