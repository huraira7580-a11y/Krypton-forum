import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, mapUserRoleToForumRank } from "@/lib/auth";
import { createForumThread, listForumThreads } from "@/lib/db";
import { isMeaningfulText } from "@/lib/validation";
import type { ForumCategory, RankId } from "@/types/krypton";

export const dynamic = "force-dynamic";

const CATEGORIES: ForumCategory[] = [
  "Announcements",
  "Survival",
  "Lifesteal",
  "BedWars",
  "SkyWars",
  "Upcoming Modes & Ideas",
  "Player & Bug Reports",
  "Off-Topic",
];

const RANKS: RankId[] = [
  "Owner",
  "Developer",
  "Moderator",
  "Support",
  "Helper",
  "Designer",
  "Builder",
  "Media",
  "KRYPTON",
  "GOD",
  "SUPREME",
  "MVP",
  "VIP",
  "Member",
  "Player",
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "All";
  const query = searchParams.get("q") ?? "";
  const sortParam = searchParams.get("sort");
  const sort =
    sortParam === "upvoted" ||
    sortParam === "discussed" ||
    sortParam === "pinned"
      ? sortParam
      : "latest";

  const threads = await listForumThreads({ category, query, sort });
  return NextResponse.json({ threads });
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as {
      title?: string;
      category?: ForumCategory;
      author?: string;
      rank?: RankId;
      tags?: string[];
      content?: string;
    };

    const titleCheck = isMeaningfulText(body.title ?? "", 6, 2, "Title");
    if (!titleCheck.valid) {
      return NextResponse.json({ error: titleCheck.error }, { status: 400 });
    }

    const contentCheck = isMeaningfulText(
      body.content ?? "",
      15,
      3,
      "Discussion body"
    );
    if (!contentCheck.valid) {
      return NextResponse.json({ error: contentCheck.error }, { status: 400 });
    }

    const category: ForumCategory =
      body.category && CATEGORIES.includes(body.category)
        ? body.category
        : "Off-Topic";

    const authorName = currentUser
      ? currentUser.minecraftIgn || currentUser.displayName
      : (body.author ?? "").trim() || "Steve";

    const rank: RankId = currentUser
      ? mapUserRoleToForumRank(currentUser.role)
      : body.rank && RANKS.includes(body.rank)
      ? body.rank
      : "Member";

    const thread = await createForumThread({
      title: body.title!,
      category,
      author: authorName,
      authorUsername: currentUser?.username,
      authorAvatarUrl: currentUser?.avatarUrl ?? null,
      rank,
      tags: Array.isArray(body.tags) ? body.tags : [],
      content: body.content!,
    });

    return NextResponse.json({ thread }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to publish discussion." },
      { status: 500 }
    );
  }
}
