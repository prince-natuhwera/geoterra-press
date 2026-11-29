import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { BookCover } from "@/components/book-cover";

export type EbookCardData = {
  id: string;
  title: string;
  author: string | null;
  price: number;
  cover_url: string | null;
  short_description?: string | null;
  hardcopy_available?: boolean;
  categories?: { name: string } | null;
  /** false while the full PDF is not uploaded yet: shown as Coming soon */
  available?: boolean;
};

export function EbookCard({ ebook, priority }: { ebook: EbookCardData; priority?: boolean }) {
  const category = ebook.categories?.name ?? null;
  const soon = ebook.available === false;
  return (
    <Link href={`/book/${ebook.id}`} className="group flex flex-col">
      <div className="relative">
        {soon && <span className="soon-tag">Coming soon</span>}
        <BookCover
          title={ebook.title}
          author={ebook.author}
          category={category}
          coverUrl={ebook.cover_url}
          priority={priority}
        />
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        <h3 className="text-[1.12rem] leading-snug sm:text-[1.3rem]">
          <span className="link">{ebook.title}</span>
        </h3>
        <div className="mt-auto flex flex-col gap-1 pt-2 md:flex-row md:flex-wrap md:items-baseline md:justify-between md:gap-x-3 md:pt-3">
          <p className="text-sm text-muted">
            {category ?? ebook.author}
            {ebook.hardcopy_available ? " · also in print" : ""}
          </p>
          <p className={`text-[15px] font-medium tabular-nums ${soon ? "text-muted" : "text-ink"}`}>{formatPrice(ebook.price)}</p>
        </div>
      </div>
    </Link>
  );
}
