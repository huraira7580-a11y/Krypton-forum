import { NextRequest, NextResponse } from "next/server";
import { issueSessionForUser } from "@/lib/auth";
import { createOrLinkOAuthUser, toSafeUser } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      provider?: string;
      email?: string;
      displayName?: string;
    };

    const provider = body.provider === "github" ? "github" : "google";
    const email = (body.email ?? "").trim().toLowerCase();
    const displayName = (body.displayName ?? "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (displayName.length < 2) {
      return NextResponse.json(
        { error: "Please enter a display name (2+ characters)." },
        { status: 400 }
      );
    }

    const user = await createOrLinkOAuthUser({
      provider,
      email,
      displayName,
    });

    const res = NextResponse.json({ user: toSafeUser(user) });
    await issueSessionForUser(res, user.id, true);
    return res;
  } catch {
    return NextResponse.json(
      { error: "OAuth sign-in failed." },
      { status: 500 }
    );
  }
}
