import { NextRequest, NextResponse } from "next/server";
import { requireOwnerUser } from "@/lib/auth";
import { cancelStaffInvite, revokeStaffAccess } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const kind = new URL(request.url).searchParams.get("type");

    if (kind === "member") {
      const res = await revokeStaffAccess(decodedId);
      if (!res.ok) {
        return NextResponse.json(
          { error: res.error || "Could not revoke staff access." },
          { status: 400 }
        );
      }
      return NextResponse.json({ revoked: true });
    }

    const cancelled = await cancelStaffInvite(decodedId);
    if (!cancelled) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }
    return NextResponse.json({ cancelled: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to revoke access." },
      { status: 500 }
    );
  }
}
