import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { findUserById, toSafeUser, updateUserRecord } from "@/lib/db";
import {
  validateDiscordUsername,
  validateMinecraftIgn,
} from "@/lib/validation";

export async function PATCH(request: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Please sign in to update your profile." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      displayName?: string;
      username?: string;
      bio?: string;
      minecraftIgn?: string;
      discordUsername?: string;
      bannerColor?: string;
      bannerTheme?: string;
      avatarUrl?: string | null;
      currentPassword?: string;
      newPassword?: string;
    };

    const updates: Parameters<typeof updateUserRecord>[1] = {};

    if (body.username !== undefined) {
      const slug = body.username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(slug)) {
        return NextResponse.json(
          {
            error:
              "Username must be 3–20 lowercase letters, numbers, or underscores.",
          },
          { status: 400 }
        );
      }
      updates.username = slug;
    }

    if (body.displayName !== undefined) {
      if (body.displayName.trim().length < 2) {
        return NextResponse.json(
          { error: "Display name must be at least 2 characters." },
          { status: 400 }
        );
      }
      updates.displayName = body.displayName.trim().slice(0, 28);
    }

    if (body.bio !== undefined) {
      updates.bio = body.bio.trim().slice(0, 280);
    }

    if (body.minecraftIgn !== undefined) {
      const ign = body.minecraftIgn.trim();
      if (ign) {
        const check = validateMinecraftIgn(ign);
        if (!check.valid) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
      }
      updates.minecraftIgn = ign;
    }

    if (body.discordUsername !== undefined) {
      const disc = body.discordUsername.trim().toLowerCase();
      if (disc) {
        const check = validateDiscordUsername(disc);
        if (!check.valid) {
          return NextResponse.json({ error: check.error }, { status: 400 });
        }
      }
      updates.discordUsername = disc;
    }

    const bannerHex = body.bannerColor ?? body.bannerTheme;
    if (bannerHex !== undefined) {
      if (/^#[0-9A-Fa-f]{6}$/.test(bannerHex)) {
        updates.bannerColor = bannerHex;
      }
    }

    if (body.avatarUrl !== undefined) {
      updates.avatarUrl = body.avatarUrl;
    }

    // Optional Password Change
    if (body.newPassword !== undefined && body.newPassword.length > 0) {
      if (body.newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      const fullUser = await findUserById(currentUser.id);
      if (fullUser?.passwordHash) {
        if (
          !body.currentPassword ||
          !verifyPassword(body.currentPassword, fullUser.passwordHash)
        ) {
          return NextResponse.json(
            { error: "Current password is incorrect." },
            { status: 400 }
          );
        }
      }
      updates.passwordHash = hashPassword(body.newPassword);
    }

    const result = await updateUserRecord(currentUser.id, updates);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "Could not update profile." },
        { status: 400 }
      );
    }

    return NextResponse.json({ user: toSafeUser(result.user) });
  } catch {
    return NextResponse.json(
      { error: "Failed to save profile changes." },
      { status: 500 }
    );
  }
}
