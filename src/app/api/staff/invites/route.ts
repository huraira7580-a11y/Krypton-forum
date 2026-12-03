import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireOwnerUser } from "@/lib/auth";
import {
  createStaffInvite,
  listStaffInvites,
  listStaffMembers,
} from "@/lib/db";
import { sendStaffInviteEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireOwnerUser();
  if (auth.error) return auth.error;

  const [invites, staffMembers] = await Promise.all([
    listStaffInvites(),
    listStaffMembers(),
  ]);

  return NextResponse.json({ invites, staffMembers });
}

export async function POST(request: NextRequest) {
  const auth = await requireOwnerUser();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      email?: string;
      staffTitle?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const staffTitle = (body.staffTitle ?? "").trim().slice(0, 40);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address for the invite." },
        { status: 400 }
      );
    }

    if (staffTitle.length < 2) {
      return NextResponse.json(
        { error: "Please select or enter a Staff Title (e.g., Moderator, Helper)." },
        { status: 400 }
      );
    }

    const token = crypto.randomBytes(24).toString("hex");
    const invite = await createStaffInvite({
      token,
      email,
      staffTitle,
      invitedBy: auth.user.displayName,
      invitedByUsername: auth.user.username,
    });

    const configuredBase = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(
      /\/+$/,
      ""
    );
    const origin = configuredBase || new URL(request.url).origin;
    const acceptUrl = `${origin}/staff/invite/${invite.token}`;

    const emailResult = await sendStaffInviteEmail({
      to: invite.email,
      staffTitle: invite.staffTitle,
      invitedBy: auth.user.displayName,
      acceptUrl,
    });

    return NextResponse.json(
      { invite, acceptUrl, emailResult },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create staff invite." },
      { status: 500 }
    );
  }
}
