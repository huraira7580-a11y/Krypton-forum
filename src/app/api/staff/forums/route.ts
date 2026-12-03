import { NextRequest, NextResponse } from "next/server";
import { mapUserRoleToForumRank, requireStaffUser } from "@/lib/auth";
import { setSiteBroadcast, staffCreateOfficialAnnouncement } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      title?: string;
      content?: string;
      tags?: string[];
      triggerBroadcast?: boolean;
      broadcastBadge?: string;
    };

    const title = (body.title ?? "").trim();
    const content = (body.content ?? "").trim();

    if (title.length < 4 || content.length < 10) {
      return NextResponse.json(
        {
          error:
            "Announcement title (4+ chars) and content (10+ chars) are required.",
        },
        { status: 400 }
      );
    }

    const thread = await staffCreateOfficialAnnouncement({
      title,
      content,
      author: auth.user.minecraftIgn || auth.user.displayName,
      authorUsername: auth.user.username,
      authorAvatarUrl: auth.user.avatarUrl,
      rank: mapUserRoleToForumRank(auth.user.role),
      tags: Array.isArray(body.tags) ? body.tags : undefined,
    });

    let broadcast = null;
    if (body.triggerBroadcast) {
      broadcast = await setSiteBroadcast({
        id: `bc-${Date.now()}`,
        message: title,
        badge: body.broadcastBadge?.trim() || "@everyone",
        linkUrl: `/forums/${thread.id}`,
        linkLabel: "Read Announcement",
        author: auth.user.displayName,
        authorRole: auth.user.role,
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ thread, broadcast }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to publish official announcement." },
      { status: 500 }
    );
  }
}
