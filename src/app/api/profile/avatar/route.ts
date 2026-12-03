import { promises as fs } from "fs";
import path from "path";
import { del, put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { toSafeUser, updateUserRecord } from "@/lib/db";

const ALLOWED_MIMES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to upload a profile picture." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIMES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only PNG, JPG, or WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 2 MB or smaller." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeId = user.id.replace(/[^a-zA-Z0-9_-]/g, "");
    const oldAvatarUrl = user.avatarUrl;
    let avatarUrl: string;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(
        `avatars/${safeId}-${Date.now()}.${ext}`,
        buffer,
        {
          access: "public",
          contentType: file.type,
          addRandomSuffix: true,
        }
      );
      avatarUrl = blob.url;
      if (oldAvatarUrl?.includes("blob.vercel-storage.com")) {
        await del(oldAvatarUrl).catch(() => {});
      }
    } else {
      const uploadsDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        "avatars"
      );
      await fs.mkdir(uploadsDir, { recursive: true });

      const filename = `${safeId}-${Date.now()}.${ext}`;
      const targetPath = path.join(uploadsDir, filename);

      await fs.writeFile(targetPath, buffer);
      avatarUrl = `/uploads/avatars/${filename}`;
    }

    const updated = await updateUserRecord(user.id, { avatarUrl });
    if (updated.error || !updated.user) {
      return NextResponse.json(
        { error: updated.error || "Could not update avatar." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      avatarUrl,
      user: toSafeUser(updated.user),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload avatar image." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to reset your profile picture." },
      { status: 401 }
    );
  }

  try {
    if (user.avatarUrl?.includes("blob.vercel-storage.com")) {
      await del(user.avatarUrl).catch(() => {});
    }

    const updated = await updateUserRecord(user.id, { avatarUrl: null });
    if (updated.error || !updated.user) {
      return NextResponse.json(
        { error: updated.error || "Could not reset avatar." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      avatarUrl: null,
      user: toSafeUser(updated.user),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reset avatar." },
      { status: 500 }
    );
  }
}
