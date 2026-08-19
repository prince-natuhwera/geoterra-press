import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-7xl px-4 pb-10">
      <div className="glass-panel flex flex-col items-center gap-4 px-8 py-8 text-center text-sm text-[#64748b] sm:flex-row sm:justify-between sm:text-left">
        <p className="flex items-center gap-2">
          <BrandMark size={22} />
          &copy; {new Date().getFullYear()} GeoTerra Press. All rights reserved.
        </p>
        <nav className="flex flex-wrap justify-center gap-5">
          <Link href="/about" className="hover:text-[#0f172a]">
            About
          </Link>
          <Link href="/contact" className="hover:text-[#0f172a]">
            Contact
          </Link>
          <Link href="/terms" className="hover:text-[#0f172a]">
            Terms
          </Link>
          <Link href="/refund-policy" className="hover:text-[#0f172a]">
            Refund Policy
          </Link>
          <Link href="/privacy" className="hover:text-[#0f172a]">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
