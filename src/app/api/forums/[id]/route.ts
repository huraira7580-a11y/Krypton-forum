import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, mapUserRoleToForumRank } from "@/lib/auth";
import {
  createForumReply,
  getForumThread,
  patchForumThread,
} from "@/lib/db";
import { isMeaningfulText } from "@/lib/validation";
import type { RankId } from "@/types/krypton";

export const dynamic = "force-dynamic";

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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const thread = await getForumThread(id, true);
  if (!thread) {
    return NextResponse.json({ error: "Thread not found." }, { status: 404 });
  }
  return NextResponse.json({ thread });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as {
      author?: string;
      rank?: RankId;
      content?: string;
    };

    const replyCheck = isMeaningfulText(body.content ?? "", 5, 2, "Reply");
    if (!replyCheck.valid) {
      return NextResponse.json({ error: replyCheck.error }, { status: 400 });
    }

    const authorName = currentUser
      ? currentUser.minecraftIgn || currentUser.displayName
      : (body.author ?? "").trim() || "Steve";

    const rank: RankId = currentUser
      ? mapUserRoleToForumRank(currentUser.role)
      : body.rank && RANKS.includes(body.rank)
      ? body.rank
      : "Member";

    const result = await createForumReply(id, {
      author: authorName,
      authorUsername: currentUser?.username,
      authorAvatarUrl: currentUser?.avatarUrl ?? null,
      rank,
      content: body.content!,
    });
    if (!result) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to post reply." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as
      | { type: "upvote"; delta?: number }
      | { type: "upvoteReply"; replyId: string; delta?: number };

    const updated = await patchForumThread(
      id,
      body.type === "upvoteReply"
        ? { type: "upvoteReply", replyId: body.replyId, delta: body.delta ?? 1 }
        : { type: "upvote", delta: body.delta ?? 1 }
    );

    if (!updated) {
      return NextResponse.json({ error: "Thread not found." }, { status: 404 });
    }
    return NextResponse.json({ thread: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update vote." },
      { status: 500 }
    );
  }
}
