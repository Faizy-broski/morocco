import { prisma } from "@/app/lib/prisma";
import { sendAbandonedDigest } from "@/app/lib/email";

const ABANDON_AFTER_MS = 60 * 60 * 1000;
/** Don't email about leads older than this if they were never notified. */
const NOTIFY_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * 1. Mark unpaid applications idle for an hour as abandoned.
 * 2. Email the admin about every abandoned lead they haven't been told about.
 *    `failureAlertAt` records that; it is cleared again if the email fails, so it is retried.
 * Safe to run from several places at once: each lead is claimed before it is emailed.
 * Customers are never emailed automatically.
 */
export async function sweepAbandoned() {
  const now = new Date();
  const cutoff = new Date(now.getTime() - ABANDON_AFTER_MS);

  const stale = await prisma.enquiry.findMany({
    where: {
      paymentStatus: "unpaid",
      abandonedAt: null,
      createdAt: { lt: cutoff },
      // Don't chase people who are still actively filling the form in.
      updatedAt: { lt: cutoff },
    },
    take: 100,
  });
  for (const e of stale) {
    await prisma.enquiry.updateMany({
      where: { id: e.id, abandonedAt: null },
      data: {
        abandonedAt: now,
        abandonReason: e.abandonReason ?? (e.detailsCompletedAt ? "Reached payment, did not pay" : "Did not finish application"),
      },
    });
  }

  const pending = await prisma.enquiry.findMany({
    where: {
      paymentStatus: "unpaid",
      abandonedAt: { not: null },
      failureAlertAt: null,
      createdAt: { gt: new Date(now.getTime() - NOTIFY_WINDOW_MS) },
    },
    include: { travellerDetails: { orderBy: { position: "asc" } } },
    take: 100,
  });

  const claimed: typeof pending = [];
  for (const e of pending) {
    const { count } = await prisma.enquiry.updateMany({
      where: { id: e.id, failureAlertAt: null },
      data: { failureAlertAt: now },
    });
    if (count) claimed.push(e);
  }
  if (!claimed.length) return { marked: stale.length, emailed: 0 };

  const sent = await sendAbandonedDigest(
    claimed.map((e) => ({ enquiry: e, travellers: e.travellerDetails })),
  ).catch((err) => {
    console.error("Digest failed", err);
    return false;
  });

  if (!sent) {
    await prisma.enquiry.updateMany({
      where: { id: { in: claimed.map((e) => e.id) } },
      data: { failureAlertAt: null },
    });
    console.error(`Abandoned digest not sent; ${claimed.length} lead(s) will be retried.`);
  }
  return { marked: stale.length, emailed: sent ? claimed.length : 0 };
}
