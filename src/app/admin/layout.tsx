import { Suspense } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { requireAdmin } from "@/lib/auth";
import { AdminNav, AdminNavLinks } from "./admin-nav";

/**
 * Full-screen admin shell, up to 1920px wide.
 * From md up it is exactly the viewport height below the 4rem header (+1px border): list pages stretch their
 * DataTable to fill it (rows scroll inside, footer stays at the bottom); other pages scroll in <main>.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SiteHeader wide />
      <div className="mx-auto grid w-full max-w-[1920px] flex-1 gap-6 px-4 py-6 sm:px-6 md:h-[calc(100svh-4rem-1px)] md:flex-none md:grid-cols-[200px_minmax(0,1fr)] md:overflow-hidden">
        <aside>
          <p className="mb-3 px-3 font-mono text-xs uppercase tracking-widest text-primary">Admin</p>
          <Suspense fallback={<AdminNavLinks />}>
            <AdminNav />
          </Suspense>
        </aside>
        <main className="flex min-h-0 min-w-0 flex-col md:overflow-y-auto">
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
