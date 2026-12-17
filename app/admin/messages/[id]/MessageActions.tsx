"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { deleteMessage, setMessageHandled } from "@/app/actions/enquiries";

export default function MessageActions({ id, handled, email, name }: { id: string; handled: boolean; email: string; name: string }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const run = (fn: () => Promise<void>, ok: string) =>
    start(async () => {
      try {
        await fn();
        toast.success(ok);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4 text-xs font-semibold">
      <a
        href={`mailto:${email}?subject=${encodeURIComponent("Your Morocco visa enquiry")}&body=${encodeURIComponent(`Hello ${name},\n\n`)}`}
        className="rounded-full bg-brand-red px-4 py-2 text-white transition hover:bg-[#8A2728]"
      >
        Reply by email
      </a>
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => setMessageHandled(id, !handled), handled ? "Marked as to answer" : "Marked as answered")}
        className="rounded-full border border-gray-200 px-4 py-2 text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
      >
        {handled ? "Mark as to answer" : "Mark as answered"}
      </button>
      {confirming ? (
        <span className="ml-auto flex items-center gap-2">
          <span className="text-gray-500">Delete this message?</span>
          <button type="button" disabled={pending} onClick={() => run(() => deleteMessage(id), "Message deleted")} className="rounded-full bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-60">
            Delete
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-full border border-gray-200 px-4 py-2 text-gray-600">
            Cancel
          </button>
        </span>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="ml-auto text-gray-400 transition hover:text-red-600">
          Delete
        </button>
      )}
    </div>
  );
}
