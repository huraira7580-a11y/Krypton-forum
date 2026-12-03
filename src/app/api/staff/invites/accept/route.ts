import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentUser,
  hashPassword,
  issueSessionForUser,
  verifyPassword,
} from "@/lib/auth";
import {
  acceptStaffInviteForUser,
  findStaffInviteByToken,
  findUserByIdentifier,
  registerCredentialsUser,
  toSafeUser,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return NextResponse.json({ error: "Missing invite token." }, { status: 400 });
  }

  const invite = await findStaffInviteByToken(token);
  if (!invite) {
    return NextResponse.json(
      { error: "This staff invite link is invalid or no longer exists." },
      { status: 404 }
    );
  }

  const expired = new Date(invite.expiresAt).getTime() <= Date.now();
  return NextResponse.json({
    invite: {
      id: invite.id,
      email: invite.email,
      staffTitle: invite.staffTitle,
      invitedBy: invite.invitedBy,
      status: invite.status,
      expiresAt: invite.expiresAt,
      expired,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      token?: string;
      mode?: "existing_session" | "login" | "register";
      username?: string;
      password?: string;
      minecraftIgn?: string;
    };

    const token = (body.token ?? "").trim();
    if (!token) {
      return NextResponse.json(
        { error: "Missing invite token." },
        { status: 400 }
      );
    }

    const invite = await findStaffInviteByToken(token);
    if (!invite) {
      return NextResponse.json(
        { error: "Invite link not found." },
        { status: 404 }
      );
    }
    if (invite.status !== "Pending") {
      return NextResponse.json(
        { error: `This invite has already been ${invite.status.toLowerCase()}.` },
        { status: 400 }
      );
    }
    if (new Date(invite.expiresAt).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "This staff invite has expired." },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    let targetUserId: string | null = null;
    let shouldIssueCookie = false;

    if (
      currentUser &&
      currentUser.email.toLowerCase() === invite.email.toLowerCase()
    ) {
      targetUserId = currentUser.id;
    } else if (body.mode === "login") {
      const password = body.password ?? "";
      const found = await findUserByIdentifier(invite.email);
      if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
        return NextResponse.json(
          { error: "Incorrect password for this invited email address." },
          { status: 401 }
        );
      }
      targetUserId = found.id;
      shouldIssueCookie = true;
    } else if (body.mode === "register") {
      const rawUsername = (body.username ?? "").trim();
      const password = body.password ?? "";
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(rawUsername)) {
        return NextResponse.json(
          {
            error:
              "Username must be 3–20 characters using letters, numbers, or underscores.",
          },
          { status: 400 }
        );
      }
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Password must be at least 8 characters long." },
          { status: 400 }
        );
      }

      const created = await registerCredentialsUser({
        username: rawUsername.toLowerCase(),
        displayName: rawUsername,
        email: invite.email,
        passwordHash: hashPassword(password),
        minecraftIgn: (body.minecraftIgn ?? "").trim(),
      });
      if (created.error || !created.user) {
        return NextResponse.json(
          { error: created.error || "Could not create account." },
          { status: 409 }
        );
      }
      targetUserId = created.user.id;
      shouldIssueCookie = true;
    } else {
      return NextResponse.json(
        {
          error: `Please sign in or create an account using ${invite.email} to accept this invite.`,
        },
        { status: 401 }
      );
    }

    const result = await acceptStaffInviteForUser(token, targetUserId);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "Could not accept invite." },
        { status: 400 }
      );
    }

    const res = NextResponse.json({ user: toSafeUser(result.user) });
    if (shouldIssueCookie) {
      await issueSessionForUser(res, result.user.id, true);
    }
    return res;
  } catch {
    return NextResponse.json(
      { error: "Failed to accept staff invitation." },
      { status: 500 }
    );
  }
}
