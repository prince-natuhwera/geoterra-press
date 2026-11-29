"use client";

import { useState } from "react";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

/**
 * Two fields, one button. The message opens in WhatsApp, already typed,
 * and the visitor presses send there. Nothing is posted from this site.
 */
export function ContactForm() {
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const url = whatsappUrl(`Hello GeoTerra Press, this is ${name}.\n\n${message}`);
    window.open(url, "_blank", "noopener,noreferrer");
    setSentUrl(url);
  }

  if (sentUrl) {
    return (
      <div className="py-4 text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e5f0e6] text-[#13803f]">
          <WhatsAppIcon size={26} />
        </span>
        <p className="mt-4 font-display text-[1.5rem] text-ink">Now press send in WhatsApp</p>
        <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">
          Your message is typed in and waiting. If WhatsApp did not open,{" "}
          <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="link-accent">
            open it here
          </a>
          .
        </p>
        <button type="button" onClick={() => setSentUrl(null)} className="btn-secondary mt-6 h-11 px-6">
          Write another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="field-label" htmlFor="name">
          Your name
        </label>
        <input id="name" name="name" type="text" required autoComplete="name" className="input-field" />
      </div>
      <div>
        <label className="field-label" htmlFor="message">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Ask about a book, an order or a printed copy. Add your order number if you have one."
          className="input-field"
        />
      </div>
      <button type="submit" className="btn-whatsapp h-12 w-full text-base">
        <WhatsAppIcon size={20} />
        Send on WhatsApp
      </button>
    </form>
  );
}
