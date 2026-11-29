import Link from "next/link";

const REASONS = [
  "Your books stay in your library after payment",
  "Download them again on any phone or computer",
  "Every order and receipt in one place",
];

/** The frame every sign-in, sign-up and password page shares. */
export function AuthShell({
  title,
  lead,
  children,
  aside = true,
}: {
  title: string;
  lead?: React.ReactNode;
  children: React.ReactNode;
  aside?: boolean;
}) {
  return (
    <div className="wrap grid min-h-[72vh] items-center gap-12 py-14 lg:grid-cols-12 lg:gap-6 lg:py-20">
      <div className={`mx-auto w-full max-w-[440px] lg:col-span-5 ${aside ? "lg:mx-0" : "lg:col-start-5"}`}>
        <h1 className="display-lg">{title}</h1>
        {lead && <p className="mt-3 text-muted">{lead}</p>}
        <div className="admin-card mt-8 p-6 sm:p-8">{children}</div>
      </div>

      {aside && (
        <aside className="hidden lg:col-span-5 lg:col-start-8 lg:block">
          <div className="rounded-[14px] bg-inv p-10 text-inv-muted">
            <p className="font-display text-[1.6rem] leading-snug text-inv-ink">Why you need an account</p>
            <ul className="check-list mt-6 space-y-4 text-[15px]">
              {REASONS.map((r) => (
                <li key={r}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#d9a47c"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-8 border-t border-white/10 pt-6 text-sm">
              Trouble signing in?{" "}
              <Link href="/contact" className="text-inv-ink underline underline-offset-4">
                Message us
              </Link>
              .
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
