import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { createPublicClient } from "@/lib/supabase/public";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

export async function SiteFooter() {
  const supabase = createPublicClient();
  const { data: categories } = await supabase.from("categories").select("id, name").order("name");

  return (
    <footer className="bg-inv text-inv-muted print:hidden">
      <div className="wrap grid gap-12 pb-10 pt-20 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-5">
          <Link href="/" className="flex items-center gap-2.5 text-inv-ink">
            <BrandMark size={30} />
            <span className="font-display text-2xl leading-none">GeoTerra Press</span>
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed">
            Practical GIS and geospatial ebooks by Prince Natuhwera. PDF download after payment,
            kept in your library to download again.
          </p>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2.5 text-inv-ink underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            <WhatsAppIcon size={18} />
            Message us on WhatsApp
          </a>
        </div>

        <FooterColumn title="Books" className="lg:col-span-3 lg:col-start-7">
          <FooterLink href="/shop">All books</FooterLink>
          {(categories ?? []).map((c) => (
            <FooterLink key={c.id} href={`/shop?category=${c.id}`}>
              {c.name}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Press" className="lg:col-span-3">
          <FooterLink href="/about">About</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/account">Your library</FooterLink>
          <FooterLink href="/refund-policy">Refund policy</FooterLink>
        </FooterColumn>
      </div>

      <div className="wrap flex flex-col gap-3 border-t border-white/10 py-7 text-[13px] lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6">
        <p className="lg:col-span-6">&copy; {new Date().getFullYear()} GeoTerra Press</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 lg:col-span-6 lg:col-start-7">
          <Link href="/privacy" className="hover:text-inv-ink">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-inv-ink">
            Terms
          </Link>
          <Link href="/credits" className="hover:text-inv-ink">
            Photographs via Wikimedia Commons
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="mb-4 text-[13px] font-medium text-inv-ink">{title}</p>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-flex min-h-9 items-center text-[15px] transition-colors hover:text-inv-ink">
        {children}
      </Link>
    </li>
  );
}
