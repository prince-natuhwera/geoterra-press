import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { WHATSAPP_NUMBER, whatsappUrl } from "@/lib/whatsapp";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact GeoTerra Press about a title, an order, a printed copy or an institutional order. Messages go straight to the press on WhatsApp.",
  alternates: { canonical: "/contact" },
};

const WA_DISPLAY = `+${WHATSAPP_NUMBER.slice(0, 3)} ${WHATSAPP_NUMBER.slice(3, 6)} ${WHATSAPP_NUMBER.slice(6)}`;

const QUESTIONS = [
  {
    q: "I paid but can't see my book",
    a: (
      <>
        Mobile money can take a minute or two to confirm. Open{" "}
        <Link href="/account" className="link-accent">
          your library
        </Link>{" "}
        and refresh. Still nothing after ten minutes? Message us with your order number and we will sort it out.
      </>
    ),
  },
  {
    q: "Where do I download a book I bought?",
    a: (
      <>
        Every book you buy stays in{" "}
        <Link href="/account" className="link-accent">
          your library
        </Link>
        . Sign in on any phone or computer and press Download, as many times as you need.
      </>
    ),
  },
  {
    q: "Can I get a printed copy?",
    a: "Some titles are also printed. The book page shows the price when one is available. Printed copies are posted after payment and we call you to arrange delivery.",
  },
  {
    q: "Do you sell to schools and organisations?",
    a: "Yes. For a class, a team or a training programme, message us with the titles and the number of readers, and we will reply with a quote.",
  },
];

export default function ContactPage() {
  return (
    <>
      {/* ── Ways to reach us + the form ───────────────────── */}
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-10 pb-20 pt-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-0 lg:pb-28 lg:pt-20">
          <div className="lg:col-span-5 lg:row-start-1">
            <p className="label">Contact</p>
            <h1 className="display-xl mt-3">Talk to the press</h1>
            <p className="lead mt-5 max-w-md">
              A question about a book, help with an order, or printed copies for a class. Every message goes
              straight to the press.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
            <div className="contact-card p-6 sm:p-10">
              <h2 className="font-display text-[1.75rem] leading-tight text-ink">Send a message</h2>
              <p className="mt-2 text-[15px] text-muted">Two minutes to write. Add your order number if it is about an order.</p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 lg:row-start-2">
            <ul className="grid gap-3 lg:mt-10">
              <li>
                <a
                  href={whatsappUrl("Hello GeoTerra Press, I have a question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-method group"
                >
                  <span className="contact-icon bg-[#13803f] text-white">
                    <WhatsAppIcon size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">Chat on WhatsApp</span>
                    <span className="block text-sm tabular-nums text-muted">{WA_DISPLAY}</span>
                  </span>
                  <Arrow />
                </a>
              </li>
              <li>
                <Link href="/account" className="contact-method group">
                  <span className="contact-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 5.5C6.5 4.4 9.3 4.6 12 6.4c2.7-1.8 5.5-2 8-.9v13.2c-2.5-1.1-5.3-.9-8 .9-2.7-1.8-5.5-2-8-.9Z" />
                      <path d="M12 6.4v13.2" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">Your library and orders</span>
                    <span className="block text-sm text-muted">Downloads, receipts and order status</span>
                  </span>
                  <Arrow />
                </Link>
              </li>
            </ul>

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-8 text-sm">
              <div>
                <dt className="text-muted">Replies</dt>
                <dd className="mt-1 font-medium text-ink">Monday to Friday</dd>
              </div>
              <div>
                <dt className="text-muted">Time zone</dt>
                <dd className="mt-1 font-medium text-ink">East Africa Time</dd>
              </div>
              <div>
                <dt className="text-muted">Based in</dt>
                <dd className="mt-1 font-medium text-ink">Uganda</dd>
              </div>
              <div>
                <dt className="text-muted">Payments</dt>
                <dd className="mt-1 font-medium text-ink">Mobile money or card</dd>
              </div>
            </dl>
          </div>

        </div>
      </section>

      {/* ── Common questions ─────────────────────────────── */}
      <section className="border-t border-line bg-surface/60 py-20 lg:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <h2 className="display-lg">Answers to common questions</h2>
            <p className="mt-4 max-w-sm text-muted">The quickest help is often here. If not, the form above reaches us directly.</p>
            <div className="photo-frame mt-10 hidden aspect-[4/3] rounded-[10px] lg:block">
              <Image
                src={PHOTOS.totalStation.src}
                alt={PHOTOS.totalStation.alt}
                fill
                sizes="(min-width: 1024px) 34vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            {QUESTIONS.map((item, i) => (
              <details key={item.q} className="accordion-item" open={i === 0}>
                <summary className="text-[17px]">
                  {item.q}
                  <svg className="accordion-icon shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <p className="max-w-xl text-[15px] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Arrow() {
  return (
    <svg className="shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
