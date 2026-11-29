import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="bg-surface/50">
      <div className="wrap grid grid-cols-1 gap-8 pb-24 pt-8 lg:grid-cols-[220px_1fr] lg:gap-12 lg:pt-12">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="label mb-3 hidden lg:block">Admin</p>
          <AdminNav />
          <div className="mt-8 hidden border-t border-line pt-6 lg:block">
            <Link href="/" className="link text-sm text-muted">
              View the store
            </Link>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
