import { Suspense } from "react";
import Link from "next/link";
import { CarFrontIcon, InboxIcon, LayoutDashboardIcon, TagIcon, UsersIcon } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { requireAdmin } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/admin/cars", label: "Cars", icon: CarFrontIcon },
  { href: "/admin/brands", label: "Brands", icon: TagIcon },
  { href: "/admin/inquiries", label: "Inquiries", icon: InboxIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[200px_1fr]">
        <aside>
          <p className="mb-3 px-3 font-mono text-xs uppercase tracking-widest text-primary">Admin</p>
          <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <item.icon className="size-4" /> {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
            <AdminGuard>{children}</AdminGuard>
          </Suspense>
        </main>
      </div>
    </>
  );
}

/** Redirects non-admins. Every admin page and action also calls requireAdmin() itself. */
async function AdminGuard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
