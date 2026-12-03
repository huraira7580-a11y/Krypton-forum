import { NextRequest, NextResponse } from "next/server";
import { getModeVotes, voteForUpcomingMode } from "@/lib/db";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

const UPCOMING_IDS = new Set(
  siteConfig.gameModes.filter((m) => m.kind === "upcoming").map((m) => m.id)
);

export async function GET() {
  const votes = await getModeVotes();
  return NextResponse.json({ votes });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { modeId?: string; delta?: number };
    if (!body.modeId || !UPCOMING_IDS.has(body.modeId as never)) {
      return NextResponse.json(
        { error: "Invalid upcoming mode." },
        { status: 400 }
      );
    }
    const delta: 1 | -1 = body.delta === -1 ? -1 : 1;
    const votes = await voteForUpcomingMode(body.modeId, delta);
    return NextResponse.json({ votes });
  } catch {
    return NextResponse.json(
      { error: "Failed to record vote." },
      { status: 500 }
    );
  }
}
