import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact GeoTerra Press about a title, an order, a printed copy or an institutional order.",
  alternates: { canonical: "/contact" },
};

const WHATSAPP_NUMBER = "256771059167";

export default function ContactPage() {
  return (
    <div className="wrap grid gap-14 pb-28 pt-14 lg:grid-cols-12 lg:gap-6 lg:pt-20">
      <div className="lg:col-span-5">
        <h1 className="display-xl">Contact the press</h1>
        <p className="lead mt-6 max-w-md">
          Questions about a title, an order, a printed copy, or buying several copies for a team
          or a class.
        </p>

        <dl className="mt-10 max-w-md border-b border-line">
          <div className="border-t border-line py-5">
            <dt className="text-sm text-muted">Hours</dt>
            <dd className="mt-1 text-ink">Monday to Friday, East Africa Time</dd>
          </div>
          <div className="border-t border-line py-5">
            <dt className="text-sm text-muted">WhatsApp</dt>
            <dd className="mt-1">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-accent"
              >
                Message GeoTerra Press on WhatsApp
              </a>
            </dd>
          </div>
          <div className="border-t border-line py-5">
            <dt className="text-sm text-muted">Orders</dt>
            <dd className="mt-1 text-ink">
              Include your order number from the confirmation page, and we can look it up faster.
            </dd>
          </div>
        </dl>
      </div>

      <div className="lg:col-span-6 lg:col-start-7">
        <div className="rounded-md border border-line bg-[#fffdf9] p-7 sm:p-10">
          <h2 className="text-[1.75rem]">Send a message</h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
