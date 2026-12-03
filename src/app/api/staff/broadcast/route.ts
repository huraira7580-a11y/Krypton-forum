import { NextRequest, NextResponse } from "next/server";
import { requireStaffUser } from "@/lib/auth";
import { getSiteBroadcast, setSiteBroadcast } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const broadcast = await getSiteBroadcast();
  return NextResponse.json({ broadcast });
}

export async function POST(request: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      clear?: boolean;
      message?: string;
      badge?: string;
      linkUrl?: string;
      linkLabel?: string;
    };

    if (body.clear || !body.message?.trim()) {
      await setSiteBroadcast(null);
      return NextResponse.json({ broadcast: null });
    }

    const message = body.message.trim().slice(0, 240);
    const badge = (body.badge ?? "").trim().slice(0, 24) || undefined;
    const linkUrl = (body.linkUrl ?? "").trim().slice(0, 240) || undefined;
    const linkLabel = (body.linkLabel ?? "").trim().slice(0, 40) || undefined;

    if (
      linkUrl &&
      !linkUrl.startsWith("/") &&
      !linkUrl.startsWith("https://") &&
      !linkUrl.startsWith("http://")
    ) {
      return NextResponse.json(
        { error: "Link URL must start with /, https://, or http://." },
        { status: 400 }
      );
    }

    const saved = await setSiteBroadcast({
      id: `bc-${Date.now()}`,
      message,
      badge,
      linkUrl,
      linkLabel,
      author: auth.user.displayName,
      authorRole: auth.user.role,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ broadcast: saved });
  } catch {
    return NextResponse.json(
      { error: "Failed to update broadcast banner." },
      { status: 500 }
    );
  }
}
