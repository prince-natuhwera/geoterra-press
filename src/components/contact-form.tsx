"use client";

import { useState } from "react";

const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "369c8ae6-a5de-469d-a2d5-d6ce3ceaff72";

type Status = "idle" | "pending" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("pending");
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.append("access_key", WEB3FORMS_ACCESS_KEY);
    formData.append("subject", "New message from GeoTerra Press contact form");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      const result = await res.json();

      if (result.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
        setError(result.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        Thanks for reaching out — we&apos;ve received your message and will get back to you soon.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status === "error" && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="name">
          Name
        </label>
        <input id="name" name="name" type="text" required className="input-field" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input-field" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="message">
          Message
        </label>
        <textarea id="message" name="message" required rows={5} className="input-field" />
      </div>

      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      <button type="submit" disabled={status === "pending"} className="btn-primary w-full">
        {status === "pending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
