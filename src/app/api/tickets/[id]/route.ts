import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  appendTicketMessage,
  getSupportTicket,
  setSupportTicketStatus,
} from "@/lib/db";
import type { TicketStatus } from "@/types/krypton";

export const dynamic = "force-dynamic";

const STATUSES: TicketStatus[] = ["Open", "In Progress", "Resolved"];

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ticket = await getSupportTicket(decodeURIComponent(id));
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }
  return NextResponse.json({ ticket });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as {
      sender?: string;
      content?: string;
      role?: "User" | "Staff";
    };
    if (!body.content || body.content.trim().length < 2) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    const ticket = await appendTicketMessage(decodeURIComponent(id), {
      sender:
        currentUser?.minecraftIgn ||
        currentUser?.displayName ||
        body.sender ||
        "Player",
      senderAvatarUrl: currentUser?.avatarUrl ?? null,
      content: body.content,
      role: body.role === "Staff" ? "Staff" : "User",
    });
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ ticket }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: TicketStatus };
    if (!body.status || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const ticket = await setSupportTicketStatus(
      decodeURIComponent(id),
      body.status
    );
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ ticket });
  } catch {
    return NextResponse.json(
      { error: "Failed to update status." },
      { status: 500 }
    );
  }
}
