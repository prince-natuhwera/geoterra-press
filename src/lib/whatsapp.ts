// One place for the press's WhatsApp number and chat links.
export const WHATSAPP_NUMBER = "256771059167";

/** A wa.me link, optionally with the message already typed in. */
export function whatsappUrl(text?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
