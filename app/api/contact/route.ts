import { NextResponse } from "next/server";
import { z } from "zod";
import { sendContactMessage } from "@/app/lib/email";
import { rateLimit } from "@/app/lib/rateLimit";
import { prisma } from "@/app/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(3000),
  website: z.string().max(200).optional(), // honeypot: humans never see this field
});

export async function POST(request: Request) {
  if (!rateLimit(request, "contact", 5)) {
    return NextResponse.json({ error: "Too many messages. Please try again shortly." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ success: true });

  const { name, email, phone, message } = parsed.data;
  try {
    // Saved first, so the message appears in the admin panel even if the email fails.
    await prisma.contactMessage.create({ data: { name, email, phone: phone || null, message } });
  } catch (err) {
    console.error("Contact message save failed", err);
    return NextResponse.json({ error: "We couldn't send your message. Please call or WhatsApp us on +44 20 3633 9033." }, { status: 500 });
  }
  await sendContactMessage(parsed.data).catch((err) => console.error("Contact message email failed", err));
  return NextResponse.json({ success: true });
}
