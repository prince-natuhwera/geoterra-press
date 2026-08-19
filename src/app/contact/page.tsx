import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with GeoTerra Press — questions about a title, an order, or a hardcopy edition.",
  alternates: { canonical: "/contact" },
};

const contactDetails = [
  {
    color: "#0ea5e9",
    label: "Email",
    value: "Usually replies within 1 business day",
    icon: <MailIcon />,
  },
  {
    color: "#8b5cf6",
    label: "What we can help with",
    value: "Order issues, hardcopy shipping, book requests, bulk/institutional orders",
    icon: <MessageIcon />,
  },
  {
    color: "#10b981",
    label: "Response time",
    value: "Monday–Friday, East Africa Time (UTC+3)",
    icon: <ClockIcon />,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:py-20">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="eyebrow justify-center">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#0ea5e9]" />
          GET IN TOUCH
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#0ea5e9]" />
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Let&apos;s talk <span className="gradient-text">books</span>
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#64748b]">
          Questions about a title, an order, or a hardcopy edition? Send a message and we&apos;ll
          get back to you directly.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="space-y-4">
          {contactDetails.map((item) => (
            <div
              key={item.label}
              className="glass-panel flex items-start gap-4 p-5 transition hover:-translate-y-0.5"
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `${item.color}12`,
                  border: `1px solid ${item.color}25`,
                  color: item.color,
                }}
              >
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0f172a]">{item.label}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-[#64748b]">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="skylight-card relative overflow-hidden p-8 sm:p-10">
          <div
            className="pointer-events-none absolute inset-x-8 top-0 h-0.5"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(14,165,233,0.6), rgba(139,92,246,0.35), transparent)",
            }}
          />
          <h2 className="mb-6 text-xl font-extrabold text-[#0f172a]">Send a message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3 6.5 9 6.5 9-6.5" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.9-.94L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5Z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}
