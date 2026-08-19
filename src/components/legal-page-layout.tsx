export function LegalPageLayout({
  eyebrow,
  heading,
  intro,
  toc,
  children,
}: {
  eyebrow: string;
  heading: React.ReactNode;
  intro: string;
  toc: { id: string; label: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:py-20">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="eyebrow justify-center">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#0ea5e9]" />
          {eyebrow}
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#0ea5e9]" />
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{heading}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#64748b]">{intro}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <nav className="hidden lg:block">
          <div className="glass-panel sticky top-28 space-y-1 p-4">
            <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
              On this page
            </p>
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block rounded-lg px-2 py-1.5 text-sm text-[#64748b] transition hover:bg-black/5 hover:text-[#0f172a]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="skylight-card relative overflow-hidden p-8 sm:p-10">
          <div
            className="pointer-events-none absolute inset-x-8 top-0 h-0.5"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(14,165,233,0.6), rgba(139,92,246,0.35), transparent)",
            }}
          />
          <div className="space-y-4 text-sm leading-relaxed text-[#334155] [&_h2]:scroll-mt-28">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
