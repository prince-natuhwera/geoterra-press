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
    <div className="wrap pb-28 pt-14 lg:pt-20">
      <div className="max-w-3xl">
        <p className="label">{eyebrow.charAt(0) + eyebrow.slice(1).toLowerCase()}</p>
        <h1 className="display-lg mt-4">{heading}</h1>
        <p className="lead mt-5 max-w-2xl">{intro}</p>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-6">
        <nav className="hidden lg:col-span-3 lg:block" aria-label="On this page">
          <p className="mb-3 text-sm text-muted">On this page</p>
          <ul className="border-b border-line">
            {toc.map((item) => (
              <li key={item.id} className="border-t border-line">
                <a href={`#${item.id}`} className="block py-2.5 text-[15px] text-ink hover:text-accent">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="prose-press lg:col-span-8 lg:col-start-5 [&_h2]:scroll-mt-24 [&_h2]:text-[1.6rem] [&_h3]:mt-6 [&_h3]:text-xl">
          {children}
        </div>
      </div>
    </div>
  );
}
