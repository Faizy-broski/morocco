"use client";

import { useState, type FormEvent } from "react";

const input =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-[#F9F9F7] px-4 py-3 text-[15px] font-normal normal-case tracking-normal text-gray-900 outline-none transition focus:border-brand-red focus:bg-white";
const label = "block text-[11px] font-bold uppercase tracking-widest text-gray-800";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "We couldn't send your message. Please try again.");
      setState("sent");
    } catch (err) {
      setError(err instanceof TypeError ? "Connection problem. Please check your internet and try again." : (err as Error).message);
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <p role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-sm font-medium text-green-800">
        Thank you. Your message has been sent and we&apos;ll reply by email.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <label className={label}>
        Full name *
        <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={input} />
      </label>
      <label className={label}>
        Email *
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={input} />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Phone (optional)
        <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={input} />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Message *
        <textarea name="message" required minLength={10} maxLength={3000} rows={5} className={input} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 sm:col-span-2">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="justify-self-start rounded-full bg-brand-red px-8 py-3.5 text-[13px] font-bold uppercase tracking-widest text-white transition hover:bg-[#8A2728] disabled:opacity-60"
      >
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
