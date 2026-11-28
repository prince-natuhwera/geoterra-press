import type { Metadata } from "next";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photograph credits",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  return (
    <div className="wrap py-20">
      <h1 className="display-lg max-w-2xl">Photograph credits</h1>
      <p className="lead mt-5 max-w-xl">
        The photographs on this site come from Wikimedia Commons and are used under the licences
        below. Book covers are drawn by GeoTerra Press.
      </p>
      <ul className="mt-12 max-w-3xl">
        {Object.values(PHOTOS).map((p) => (
          <li key={p.src} className="border-t border-line py-5">
            <a href={p.page} target="_blank" rel="noopener noreferrer" className="link-accent">
              {p.alt}
            </a>
            <p className="mt-1 text-sm text-muted">
              By {p.by},{" "}
              <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer" className="link-accent">
                {p.licence}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
