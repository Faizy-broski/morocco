import { NextResponse } from "next/server";
import { sweepAbandoned } from "@/app/lib/abandonedSweep";

/**
 * Manual / external trigger for the abandoned sweep. The app also runs it on its own
 * (see instrumentation.ts), so a crontab entry is optional.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await sweepAbandoned());
}
