import Link from "next/link";
import { notFound } from "next/navigation";
import { verifySession } from "@/app/lib/dal";
import { prisma } from "@/app/lib/prisma";
import MessageActions from "./MessageActions";

export const dynamic = "force-dynamic";

export default async function MessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await verifySession();
  const { id } = await params;
  const m = await prisma.contactMessage.findUnique({ where: { id } });
  if (!m) notFound();
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/London" }).format(m.createdAt);

  return (
    <div className="min-h-screen bg-[#F9F9F7] px-4 py-10 lg:px-10">
      <div className="max-w-5xl mx-auto">
        <Link href="/admin?tab=messages" className="text-sm font-medium text-gray-500 hover:text-brand-red">&larr; All messages</Link>

        <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-brand-red text-[11px] font-bold tracking-widest uppercase mb-1">Contact page message</p>
            <h1 className="font-playfair text-4xl text-gray-900">{m.name}</h1>
            <p className="mt-1 text-sm text-gray-500">{when}</p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm font-medium ${m.handled ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
            {m.handled ? "Answered" : "To answer"}
          </span>
        </div>

        <section className="bg-white rounded-[1.5rem] border border-gray-100 p-6 lg:p-8 shadow-[0_20px_60px_rgb(0,0,0,0.04)]">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 mb-6 border-b border-gray-100">
            <div>
              <dt className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Email</dt>
              <dd className="mt-0.5 text-[15px] text-gray-900 break-words"><a href={`mailto:${m.email}`} className="hover:text-brand-red">{m.email}</a></dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Phone</dt>
              <dd className="mt-0.5 text-[15px] text-gray-900">{m.phone ? <a href={`tel:${m.phone}`} className="hover:text-brand-red">{m.phone}</a> : "-"}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Received</dt>
              <dd className="mt-0.5 text-[15px] text-gray-900">{when}</dd>
            </div>
          </dl>
          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-700">{m.message}</p>
          <MessageActions id={m.id} handled={m.handled} email={m.email} name={m.name} />
        </section>
      </div>
    </div>
  );
}
