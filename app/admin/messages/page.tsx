import { verifySession } from "@/app/lib/dal";
import { prisma } from "@/app/lib/prisma";
import MessageActions from "./MessageActions";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  await verifySession();
  const messages = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  const open = messages.filter((m) => !m.handled).length;
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

  return (
    <div className="min-h-screen bg-[#F9F9F7] px-4 py-10 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <a href="/admin" className="text-sm font-semibold text-brand-red hover:underline">
          &larr; Back to enquiries
        </a>
        <div className="mt-4 mb-8">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-brand-red">Contact page</p>
          <h1 className="font-playfair text-4xl font-medium text-gray-900">Messages</h1>
          <p className="mt-2 text-sm text-gray-500">
            {open} to answer · {messages.length} total
          </p>
        </div>

        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-[1.5rem] bg-white p-6 shadow-[0_20px_60px_rgb(0,0,0,0.04)] ${m.handled ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">{m.name}</p>
                  <a href={`mailto:${m.email}`} className="block text-sm text-gray-500 hover:text-brand-red">{m.email}</a>
                  {m.phone && <a href={`tel:${m.phone}`} className="block text-sm text-gray-500 hover:text-brand-red">{m.phone}</a>}
                </div>
                <div className="text-right">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${m.handled ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-800"}`}>
                    {m.handled ? "Answered" : "To answer"}
                  </span>
                  <p className="mt-1 text-xs text-gray-400">{fmt.format(m.createdAt)}</p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-700">{m.message}</p>
              <MessageActions id={m.id} handled={m.handled} email={m.email} name={m.name} />
            </li>
          ))}
          {messages.length === 0 && (
            <li className="rounded-[1.5rem] bg-white p-10 text-center text-gray-500">No messages yet. Anything sent from the contact page will appear here.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
