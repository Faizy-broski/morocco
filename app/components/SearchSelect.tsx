"use client";

import { useEffect, useId, useRef, useState } from "react";

type Props = {
  id: string;
  name: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  inputClassName: string;
  chevron: React.ReactNode;
};

/** A dropdown you can type into: filters the list as you type, and only accepts a listed value. */
export default function SearchSelect({ id, name, value, options, onChange, inputClassName, chevron }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  const q = query.trim().toLowerCase();
  const shown = open ? (q ? options.filter((o) => o.toLowerCase().includes(q)) : options) : [];

  useEffect(() => {
    root.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (o: string) => {
    onChange(o);
    setQuery("");
    setOpen(false);
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          setQuery("");
        }
      }}
    >
      <input type="hidden" name={name} value={value} />
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        value={open ? query : value}
        placeholder={open ? (value || "Type to search…") : "Select…"}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, shown.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open) {
            e.preventDefault();
            if (shown[active]) choose(shown[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
            setQuery("");
          }
        }}
        className={`${inputClassName} pr-6`}
      />
      {chevron}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-[0_16px_40px_rgb(0,0,0,0.15)]"
        >
          {shown.length ? (
            shown.map((o, i) => (
              <li
                key={o}
                data-i={i}
                role="option"
                aria-selected={o === value}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer rounded-xl px-3 py-2 text-[15px] ${i === active ? "bg-[#F9F9F7]" : ""} ${o === value ? "font-bold text-brand-red" : "text-gray-900"}`}
              >
                {o}
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-gray-500">No match</li>
          )}
        </ul>
      )}
    </div>
  );
}
