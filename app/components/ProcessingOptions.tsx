"use client";

import { PROCESSING_OPTIONS, amountPenceFor, type ProcessingValue } from "@/app/lib/constants";

type Props = {
  value: ProcessingValue;
  onChange: (value: ProcessingValue) => void;
  travellers: number;
};

const gbp = (pence: number) => `£${(pence / 100).toFixed(2)}`;

/** Processing speed as two tick-box cards (one is always selected), followed by the order total. */
export default function ProcessingOptions({ value, onChange, travellers }: Props) {
  const selected = PROCESSING_OPTIONS.find((o) => o.value === value) ?? PROCESSING_OPTIONS[0];

  return (
    <fieldset className="mt-6">
      <legend className="mb-2 text-[11px] font-bold uppercase tracking-widest text-gray-800">
        Processing speed <span aria-hidden>*</span>
      </legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PROCESSING_OPTIONS.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-red/40 ${
                checked ? "border-brand-red bg-[#FFF8F8]" : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <input type="radio" name="processing-speed" value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                  checked ? "border-brand-red bg-brand-red text-white" : "border-gray-300 bg-white text-transparent"
                }`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-semibold text-gray-900">{o.name}</span>
                <span className="block text-[13px] text-gray-500">{o.time}</span>
              </span>
              <span className="text-right">
                <span className="block text-lg font-bold tabular-nums text-gray-900">£{o.price}</span>
                <span className="block text-[11px] text-gray-500">per applicant</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-[#F9F9F7] px-5 py-4" aria-live="polite">
        <div>
          <span className="block text-[15px] font-semibold text-gray-900">Total to pay</span>
          <span className="block text-[13px] text-gray-500">
            {selected.name} processing · {travellers} {travellers === 1 ? "traveller" : "travellers"} × £{selected.price}
          </span>
        </div>
        <span className="text-2xl font-bold tabular-nums text-brand-red">{gbp(amountPenceFor(value, travellers))}</span>
      </div>
    </fieldset>
  );
}
