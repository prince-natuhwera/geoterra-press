import Link from "next/link";
import { formatPrice } from "@/lib/format";

export type EbookCardData = {
  id: string;
  title: string;
  author: string | null;
  price: number;
  cover_url: string | null;
  short_description: string | null;
  hardcopy_available?: boolean;
};

export function EbookCard({ ebook }: { ebook: EbookCardData }) {
  return (
    <Link href={`/book/${ebook.id}`} className="skylight-card group flex flex-col p-4">
      <div className="mb-4 aspect-[3/4] overflow-hidden rounded-xl bg-slate-100">
        {ebook.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ebook.cover_url}
            alt={ebook.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#94a3b8]">
            No cover
          </div>
        )}
      </div>
      {ebook.hardcopy_available && (
        <span className="mb-1.5 w-fit rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#64748b]">
          Also in print
        </span>
      )}
      <h3 className="font-bold text-[#0f172a] group-hover:text-[#0ea5e9]">{ebook.title}</h3>
      {ebook.author && <p className="text-sm text-[#64748b]">{ebook.author}</p>}
      {ebook.short_description && (
        <p className="mt-2 line-clamp-2 text-sm text-[#64748b]">{ebook.short_description}</p>
      )}
      <p className="mt-auto pt-3 font-extrabold text-[#0f172a]">{formatPrice(ebook.price)}</p>
    </Link>
  );
}
