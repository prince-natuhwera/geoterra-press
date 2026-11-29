"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

/**
 * The floating "Chat on WhatsApp" button, on every public page.
 * On a book page the message names the book, so the reply can be specific.
 * On phones it slips away while you scroll down (so it never sits on top of
 * what you're reading) and comes back when you scroll up or reach the end.
 */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const [tucked, setTucked] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 80;
      if (Math.abs(y - last) < 8) return;
      setTucked(y > last && y > 200 && !atEnd);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hidden in admin, and on Contact, where the page itself is the WhatsApp form.
  if (pathname.startsWith("/admin") || pathname === "/contact") return null;

  function message() {
    if (pathname.startsWith("/book/")) {
      const title = document.querySelector("h1")?.textContent?.trim();
      if (title) return `Hello GeoTerra Press, I have a question about "${title}".`;
    }
    if (pathname.startsWith("/order/") || pathname.startsWith("/checkout") || pathname.startsWith("/cart")) {
      return "Hello GeoTerra Press, I need help with my order.";
    }
    return "Hello GeoTerra Press, I have a question.";
  }

  return (
    <a
      href={whatsappUrl("Hello GeoTerra Press, I have a question.")}
      onClick={(e) => {
        e.currentTarget.href = whatsappUrl(message());
      }}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      data-tucked={tucked || undefined}
      aria-label="Chat with GeoTerra Press on WhatsApp (opens WhatsApp)"
    >
      <WhatsAppIcon size={26} />
      <span className="wa-float-label">Chat on WhatsApp</span>
    </a>
  );
}
