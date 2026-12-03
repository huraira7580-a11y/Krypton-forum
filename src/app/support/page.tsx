import type { Metadata } from "next";
import { listSupportTickets } from "@/lib/db";
import { SupportClient } from "@/components/support/SupportClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Support & Helpdesk",
  description:
    "Open a support ticket, appeal bans, report bugs or cheaters, browse FAQs, and contact the Krypton Network support team.",
};

export default async function SupportPage() {
  const initialTickets = await listSupportTickets();
  return <SupportClient initialTickets={initialTickets} />;
}
