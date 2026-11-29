import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact GeoTerra Press about a title, an order, a printed copy or an institutional order.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="wrap pb-28 pt-14 lg:pt-20">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="display-lg">Get in touch</h1>
        <p className="lead mx-auto mt-4 max-w-md">
          Questions about a book, an order or a printed copy. Your message goes to the press on
          WhatsApp.
        </p>
      </div>

      <div className="admin-card mx-auto mt-10 max-w-xl p-6 shadow-[0_24px_48px_-32px_rgba(42,38,34,0.35)] sm:p-9">
        <ContactForm />
      </div>

      <p className="mx-auto mt-6 max-w-xl text-center text-sm text-muted">
        Replies come Monday to Friday, East Africa Time.
      </p>
    </div>
  );
}
