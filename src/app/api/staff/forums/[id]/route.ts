import { NextRequest, NextResponse } from "next/server";
import { requireStaffUser } from "@/lib/auth";
import { staffDeleteThread, staffModerateThread } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      pinned?: boolean;
      locked?: boolean;
      official?: boolean;
    };

    const thread = await staffModerateThread(decodeURIComponent(id), {
      pinned: body.pinned,
      locked: body.locked,
      official: body.official,
    });
    if (!thread) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }
    return NextResponse.json({ thread });
  } catch {
    return NextResponse.json(
      { error: "Failed to moderate thread." },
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
    const deleted = await staffDeleteThread(decodeURIComponent(id));
    if (!deleted) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete thread." },
      { status: 500 }
    );
  }
}
