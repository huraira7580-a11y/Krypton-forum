import { NextResponse } from "next/server";
import { fetchYouTubeVideos } from "@/lib/live-data";

export const revalidate = 3600;

export async function GET() {
  const data = await fetchYouTubeVideos();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
