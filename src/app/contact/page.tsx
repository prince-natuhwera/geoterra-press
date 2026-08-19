import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with GeoTerra Press — questions about a title, an order, or a hardcopy edition.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <h1 className="mb-6 text-center text-2xl font-extrabold">
        Get in <span className="gradient-text">touch</span>
      </h1>
      <div className="skylight-card p-8">
        <ContactForm />
      </div>
    </div>
  );
}
