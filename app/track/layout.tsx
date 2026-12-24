import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Track Your Morocco Visa Application | Morocco Visa Service" },
  description:
    "Check the status of your Morocco visa application. Enter your tracking code to see the latest update.",
  alternates: { canonical: "/track" },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
