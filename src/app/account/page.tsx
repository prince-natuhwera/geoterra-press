import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/format";
import { downloadHref } from "@/lib/downloads";
import { whatsappUrl } from "@/lib/whatsapp";
import { SignOutButton } from "@/components/sign-out-button";
import { BookCover } from "@/components/book-cover";
import { Notice } from "@/components/notice";
import { ProfileForm, PasswordForm } from "@/components/profile-forms";

export const metadata: Metadata = { title: "Your library", robots: { index: false, follow: false } };

const PAYMENT_CHIP: Record<string, { label: string; cls: string }> = {
  completed: { label: "Paid", cls: "status-ok" },
  pending: { label: "Waiting for payment", cls: "status-warn" },
  failed: { label: "Failed", cls: "status-missing" },
  expired: { label: "Expired", cls: "status-off" },
  cancelled: { label: "Cancelled", cls: "status-off" },
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ download?: string }> }) {
  const { download } = await searchParams;
  const { supabase, user } = await requireUser("/account");

  const [{ data: profile }, { data: entitlements }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, created_at").eq("id", user.id).single(),
    supabase
      .from("entitlements")
      .select("ebook_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, total, payment_status, created_at, items")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  // Book details via the service role (after RLS returned only this user's
  // entitlements): the public policy hides unpublished books, and a bought
  // book must stay in the library even if it is later taken off sale.
  const ownedIds = (entitlements ?? []).map((e) => e.ebook_id);
  const { data: ownedBooks } = ownedIds.length
    ? await createAdminClient()
        .from("ebooks")
        .select("id, title, author, cover_url, categories(name)")
        .in("id", ownedIds)
    : { data: [] };
  const bookById = new Map((ownedBooks ?? []).map((b) => [b.id, b]));
  const library = (entitlements ?? []).map((e) => ({ ebook_id: e.ebook_id, ebooks: bookById.get(e.ebook_id) ?? null }));
  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="wrap pb-24 pt-10 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label">{user.email}</p>
          <h1 className="display-lg mt-2">{firstName ? `${firstName}'s library` : "Your library"}</h1>
        </div>
        <SignOutButton className="btn-secondary h-10 px-5 text-sm" />
      </div>

      {download === "unavailable" && (
        <Notice tone="error" className="mt-6 max-w-2xl">
          That download isn&apos;t available right now. Try again in a minute, or{" "}
          <a className="underline" href={whatsappUrl("Hello GeoTerra Press, a download in my library isn't working.")} target="_blank" rel="noopener noreferrer">
            message us on WhatsApp
          </a>
          .
        </Notice>
      )}

      <section className="mt-10" aria-labelledby="library-heading">
        <h2 id="library-heading" className="sr-only">
          Your books
        </h2>
        {library.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
            {library.map((e) => (
              <li key={e.ebook_id} className="flex flex-col">
                <Link href={`/book/${e.ebook_id}`} tabIndex={-1} aria-hidden="true">
                  <BookCover
                    title={e.ebooks?.title ?? "Untitled"}
                    author={e.ebooks?.author}
                    category={e.ebooks?.categories?.name}
                    coverUrl={e.ebooks?.cover_url}
                    sizes="(min-width: 1024px) 200px, 45vw"
                  />
                </Link>
                <p className="mt-4 flex-1 font-display text-[1.05rem] leading-snug text-ink">{e.ebooks?.title ?? "Untitled"}</p>
                <a href={downloadHref(e.ebook_id)} className="btn-primary mt-3 h-10 w-full text-sm">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
                  </svg>
                  Download
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="admin-card flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-[1.35rem] text-ink">No books here yet</p>
              <p className="mt-1 text-sm text-muted">Books you buy land here, ready to download whenever you need them.</p>
            </div>
            <Link href="/shop" className="btn-primary h-11 px-6">
              Browse the books
            </Link>
          </div>
        )}
      </section>

      <section id="orders" className="mt-20 scroll-mt-24" aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="text-[1.6rem]">
          Orders
        </h2>
        {(orders ?? []).length > 0 ? (
          <div className="admin-card mt-5 overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Books</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {(orders ?? []).map((order) => {
                  const items = (order.items as { title: string }[] | null) ?? [];
                  const chip = PAYMENT_CHIP[order.payment_status] ?? PAYMENT_CHIP.cancelled;
                  return (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/order/${order.id}`} className="link-accent font-medium tabular-nums">
                          {order.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="max-w-[18rem] truncate text-body">
                        {items[0]?.title ?? "—"}
                        {items.length > 1 ? ` and ${items.length - 1} more` : ""}
                      </td>
                      <td className="tabular-nums">{formatPrice(order.total)}</td>
                      <td>
                        <span className={`status-chip ${chip.cls}`}>{chip.label}</span>
                        {order.payment_status === "completed" && (
                          <a href={`/order/${order.id}/invoice/pdf`} className="link-accent ml-3 text-[13px]">
                            Receipt PDF
                          </a>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-muted">
                        {new Date(order.created_at).toLocaleDateString("en-UG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">No orders yet.</p>
        )}
      </section>

      <section id="profile" className="mt-20 scroll-mt-24" aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-[1.6rem]">
          Profile
        </h2>
        <p className="mt-1 text-sm text-muted">
          Member since{" "}
          {new Date(profile?.created_at ?? user.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="admin-card p-6 sm:p-8">
            <h3 className="text-[1.2rem]">Your details</h3>
            <div className="mt-5">
              <ProfileForm name={profile?.full_name ?? ""} phone={profile?.phone ?? ""} email={user.email ?? ""} />
            </div>
          </div>
          <div className="admin-card self-start p-6 sm:p-8">
            <h3 className="text-[1.2rem]">Password</h3>
            <div className="mt-5">
              <PasswordForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
