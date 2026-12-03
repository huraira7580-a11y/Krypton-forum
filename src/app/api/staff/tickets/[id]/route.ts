import { NextRequest, NextResponse } from "next/server";
import { mapUserRoleToForumRank, requireStaffUser } from "@/lib/auth";
import {
  appendTicketMessage,
  setSupportTicketStatus,
  staffDeleteTicket,
} from "@/lib/db";
import type { TicketStatus } from "@/types/krypton";

export const dynamic = "force-dynamic";

const VALID_STATUSES: TicketStatus[] = ["Open", "In Progress", "Resolved"];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { content?: string };
    const content = (body.content ?? "").trim();
    if (content.length < 2) {
      return NextResponse.json(
        { error: "Reply message cannot be empty." },
        { status: 400 }
      );
    }

    const updated = await appendTicketMessage(decodeURIComponent(id), {
      sender: auth.user.minecraftIgn || auth.user.displayName,
      senderAvatarUrl: auth.user.avatarUrl,
      role: "Staff",
      rank: mapUserRoleToForumRank(auth.user.role),
      content,
    });

    if (!updated) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ ticket: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to post staff reply." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: TicketStatus };
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid ticket status." },
        { status: 400 }
      );
    }

    const updated = await setSupportTicketStatus(
      decodeURIComponent(id),
      body.status
    );
    if (!updated) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ ticket: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update ticket status." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const deleted = await staffDeleteTicket(decodeURIComponent(id));
    if (!deleted) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete ticket." },
      { status: 500 }
    );
  }
}
