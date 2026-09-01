const WHATSAPP_NUMBER = "256771059167";
const PHONE_DISPLAY = "0771059167";
const WHATSAPP_MESSAGE = "Hi! I have a question about GeoTerra Press.";

export function FloatingContactButtons() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      <a
        href={`tel:+${WHATSAPP_NUMBER}`}
        aria-label={`Call GeoTerra Press at ${PHONE_DISPLAY}`}
        title={`Call ${PHONE_DISPLAY}`}
        className="group flex h-13 w-13 items-center justify-center rounded-full text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
        style={{
          height: 52,
          width: 52,
          background: "linear-gradient(135deg, #22d3ee, #0ea5e9, #8b5cf6)",
          boxShadow: "0 8px 24px rgba(14, 165, 233, 0.35), 0 2px 8px rgba(15, 23, 42, 0.12)",
        }}
      >
        <PhoneIcon />
      </a>
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Message GeoTerra Press on WhatsApp at ${PHONE_DISPLAY}`}
        title="Chat on WhatsApp"
        className="flex items-center justify-center rounded-full text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
        style={{
          height: 52,
          width: 52,
          background: "#25D366",
          boxShadow: "0 8px 24px rgba(37, 211, 102, 0.35), 0 2px 8px rgba(15, 23, 42, 0.12)",
        }}
      >
        <WhatsAppIcon />
      </a>
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.148-.67.15-.198.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12.001 2C6.478 2 2 6.478 2 12c0 1.99.583 3.845 1.588 5.4L2 22l4.735-1.55A9.953 9.953 0 0 0 12.001 22C17.523 22 22 17.523 22 12S17.523 2 12.001 2zm0 18.2a8.16 8.16 0 0 1-4.166-1.14l-.299-.177-3.11 1.018 1.033-3.033-.194-.31A8.166 8.166 0 1 1 20.166 12a8.176 8.176 0 0 1-8.165 8.2z" />
    </svg>
  );
}
