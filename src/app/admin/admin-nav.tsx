"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarFrontIcon, InboxIcon, LayoutDashboardIcon, TagIcon, UsersIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/cars", label: "Cars", icon: CarFrontIcon },
  { href: "/admin/brands", label: "Brands", icon: TagIcon },
  { href: "/admin/inquiries", label: "Inquiries", icon: InboxIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
];

/** Admin sidebar with the current section highlighted (reads the URL, so render it inside <Suspense>). */
export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Same links without a highlight: the Suspense fallback while the URL is not known yet. */
export function AdminNavLinks({ pathname = "" }: { pathname?: string }) {
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {nav.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <item.icon className="size-4" /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
