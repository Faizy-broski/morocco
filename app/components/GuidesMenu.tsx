"use client";

import { useEffect, useRef, useState } from "react";
import { GUIDE_CITIES, GUIDE_TOPICS } from "../lib/guides-nav";

/** Desktop header dropdown listing the visa guide and city pages. */
export default function GuidesMenu({ hoverClass = "hover:text-brand-red" }: { hoverClass?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 font-bold transition ${hoverClass}`}
      >
        Visa Guides
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={`transition ${open ? "rotate-180" : ""}`} aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4">
          <div className="grid w-[600px] grid-cols-[200px_1fr] gap-6 rounded-3xl border border-gray-100 bg-white p-6 text-left text-gray-800 [text-shadow:none] shadow-[0_30px_80px_rgba(0,0,0,0.18)]">
            <div>
              <p className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.2em] text-gray-500">Visa guides</p>
              <ul className="space-y-1">
                {GUIDE_TOPICS.map((t) => (
                  <li key={t.href}>
                    <a href={t.href} className="block rounded-lg px-3 py-2 text-[14px] font-semibold transition hover:bg-[#F9F9F7] hover:text-brand-red">
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-l border-gray-100 pl-6">
              <p className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.2em] text-gray-500">By UK city</p>
              <ul className="grid grid-cols-3 gap-1">
                {GUIDE_CITIES.map((c) => (
                  <li key={c.href}>
                    <a href={c.href} className="block rounded-lg px-3 py-2 text-[14px] font-semibold text-gray-800 transition hover:bg-[#F9F9F7] hover:text-brand-red">
                      {c.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
