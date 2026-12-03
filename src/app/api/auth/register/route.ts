import { NextRequest, NextResponse } from "next/server";
import {
  hashPassword,
  issueSessionForUser,
} from "@/lib/auth";
import { registerCredentialsUser, toSafeUser } from "@/lib/db";
import { validateMinecraftIgn } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      username?: string;
      email?: string;
      password?: string;
      minecraftIgn?: string;
    };

    const rawUsername = (body.username ?? "").trim();
    const rawEmail = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const minecraftIgn = (body.minecraftIgn ?? "").trim();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(rawUsername)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–20 characters using letters, numbers, or underscores.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (minecraftIgn) {
      const ignCheck = validateMinecraftIgn(minecraftIgn);
      if (!ignCheck.valid) {
        return NextResponse.json({ error: ignCheck.error }, { status: 400 });
      }
    }

    const passwordHash = hashPassword(password);
    const result = await registerCredentialsUser({
      username: rawUsername.toLowerCase(),
      displayName: rawUsername,
      email: rawEmail,
      passwordHash,
      minecraftIgn,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "Could not create account." },
        { status: 409 }
      );
    }

    const safe = toSafeUser(result.user);
    const res = NextResponse.json({ user: safe }, { status: 201 });
    await issueSessionForUser(res, result.user.id, true);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
