import { NextRequest, NextResponse } from "next/server";
import {
  ensureOwnerProvisioned,
  issueSessionForUser,
  verifyPassword,
} from "@/lib/auth";
import { findUserByIdentifier, toSafeUser } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    await ensureOwnerProvisioned();
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const identifier = (body.identifier ?? "").trim();
    const password = body.password ?? "";
    const rememberMe = body.rememberMe !== false;

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your email/username and password." },
        { status: 400 }
      );
    }

    const user = await findUserByIdentifier(identifier);
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        {
          error: user
            ? `This account signs in via ${user.provider.toUpperCase()}. Use Continue with ${
                user.provider === "google" ? "Google" : "GitHub"
              }.`
            : "Invalid email/username or password.",
        },
        { status: 401 }
      );
    }

    const ok = verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid email/username or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ user: toSafeUser(user) });
    await issueSessionForUser(res, user.id, rememberMe);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Sign in failed. Please try again." },
      { status: 500 }
    );
  }
}
