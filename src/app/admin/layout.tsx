import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-extrabold">
          Admin <span className="gradient-text">console</span>
        </h1>
        <Link href="/admin/ebooks" className="btn-secondary h-10 px-4 text-sm">
          Ebooks
        </Link>
        <Link href="/admin/categories" className="btn-secondary h-10 px-4 text-sm">
          Categories
        </Link>
        <Link href="/admin/orders" className="btn-secondary h-10 px-4 text-sm">
          Orders
        </Link>
      </div>
      {children}
    </div>
  );
}
