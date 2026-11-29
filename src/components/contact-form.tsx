"use client";

import { useState } from "react";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

const TOPICS = [
  { id: "book", label: "A book", hint: "Which book, and what would you like to know?" },
  { id: "order", label: "My order", hint: "What went wrong, or what do you need?" },
  { id: "print", label: "Printed copy", hint: "Which title, how many, and where should it go?" },
  { id: "bulk", label: "Bulk or institution", hint: "Your organisation, the titles and roughly how many readers." },
  { id: "other", label: "Something else", hint: "Ask anything." },
] as const;

type TopicId = (typeof TOPICS)[number]["id"];

/**
 * Pick a topic, write a message, press send: it opens in WhatsApp already
 * typed, and the visitor sends it from there. Nothing is posted from this site.
 */
export function ContactForm() {
  const [topic, setTopic] = useState<TopicId>("book");
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const current = TOPICS.find((t) => t.id === topic)!;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const order = String(data.get("order") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const lines = [
      `Hello GeoTerra Press, this is ${name}.`,
      `Topic: ${current.label}${order ? ` (order ${order})` : ""}`,
      "",
      message,
    ];
    const url = whatsappUrl(lines.join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
    setSentUrl(url);
  }

  if (sentUrl) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center py-6 text-center" role="status">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-[#e5f0e6] text-[#13803f]">
          <WhatsAppIcon size={30} />
        </span>
        <p className="mt-5 font-display text-[1.75rem] leading-tight text-ink">Now press send in WhatsApp</p>
        <p className="mx-auto mt-3 max-w-xs text-[15px] text-muted">
          Your message is typed in and waiting. If WhatsApp did not open,{" "}
          <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="link-accent">
            open it here
          </a>
          .
        </p>
        <button type="button" onClick={() => setSentUrl(null)} className="btn-secondary mt-7 h-11 px-6">
          Write another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset>
        <legend className="field-label">What is it about?</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <label key={t.id} className="topic-chip">
              <input
                type="radio"
                name="topic"
                value={t.id}
                checked={topic === t.id}
                onChange={() => setTopic(t.id)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`grid gap-5 ${topic === "order" ? "sm:grid-cols-2" : ""}`}>
        <div>
          <label className="field-label" htmlFor="name">
            Your name
          </label>
          <input id="name" name="name" type="text" required autoComplete="name" className="input-field" />
        </div>
        {topic === "order" && (
          <div>
            <label className="field-label" htmlFor="order">
              Order number <span className="font-normal text-muted">(if you have it)</span>
            </label>
            <input id="order" name="order" type="text" placeholder="e.g. 3F2A9C1B" className="input-field uppercase placeholder:normal-case" />
          </div>
        )}
      </div>

      <div>
        <label className="field-label" htmlFor="message">
          Message
        </label>
        <textarea id="message" name="message" required rows={6} placeholder={current.hint} className="input-field" />
      </div>

      <div>
        <button type="submit" className="btn-whatsapp h-12 w-full text-base">
          <WhatsAppIcon size={20} />
          Send on WhatsApp
        </button>
        <p className="mt-3 text-center text-[13px] text-muted">
          Opens WhatsApp with your message typed in. You press send there.
        </p>
      </div>
    </form>
  );
}
