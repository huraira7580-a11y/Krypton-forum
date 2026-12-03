import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createSupportTicket, listSupportTickets } from "@/lib/db";
import { notifyTicketWebhook } from "@/lib/webhooks";
import {
  isMeaningfulText,
  validateDiscordUsername,
  validateMinecraftIgn,
  validateUrlField,
} from "@/lib/validation";
import type { TicketCategory, TicketPriority } from "@/types/krypton";

export const dynamic = "force-dynamic";

const CATEGORIES: TicketCategory[] = [
  "Store & Purchases",
  "Ban / Mute Appeal",
  "Bug Report",
  "Player Report",
  "Creator / Partner",
  "General Help",
];

const PRIORITIES: TicketPriority[] = ["Low", "Normal", "High", "Urgent"];

export async function GET() {
  const tickets = await listSupportTickets();
  return NextResponse.json({ tickets });
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as {
      subject?: string;
      category?: TicketCategory;
      ign?: string;
      discord?: string;
      priority?: TicketPriority;
      description?: string;
      evidenceUrl?: string;
    };

    const ignCheck = validateMinecraftIgn(body.ign ?? "");
    if (!ignCheck.valid) {
      return NextResponse.json({ error: ignCheck.error }, { status: 400 });
    }

    const discordCheck = validateDiscordUsername(body.discord ?? "");
    if (!discordCheck.valid) {
      return NextResponse.json({ error: discordCheck.error }, { status: 400 });
    }

    const subjectCheck = isMeaningfulText(body.subject ?? "", 10, 3, "Subject");
    if (!subjectCheck.valid) {
      return NextResponse.json({ error: subjectCheck.error }, { status: 400 });
    }

    const descCheck = isMeaningfulText(
      body.description ?? "",
      30,
      6,
      "Detailed description"
    );
    if (!descCheck.valid) {
      return NextResponse.json({ error: descCheck.error }, { status: 400 });
    }

    const evidenceCheck = validateUrlField(body.evidenceUrl ?? "", {
      required: false,
      httpsOnly: true,
      label: "Evidence link",
    });
    if (!evidenceCheck.valid) {
      return NextResponse.json({ error: evidenceCheck.error }, { status: 400 });
    }

    const category: TicketCategory =
      body.category && CATEGORIES.includes(body.category)
        ? body.category
        : "General Help";
    const priority: TicketPriority =
      body.priority && PRIORITIES.includes(body.priority)
        ? body.priority
        : "Normal";

    const ticket = await createSupportTicket({
      userId: currentUser?.id,
      username: currentUser?.username,
      userAvatarUrl: currentUser?.avatarUrl ?? null,
      subject: body.subject!,
      category,
      ign: body.ign!,
      discord: body.discord!.trim().toLowerCase(),
      priority,
      description: body.description!,
      evidenceUrl: body.evidenceUrl,
    });

    await notifyTicketWebhook(ticket);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit ticket." },
      { status: 500 }
    );
  }
}
