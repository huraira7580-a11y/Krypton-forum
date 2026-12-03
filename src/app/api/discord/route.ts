import { NextResponse } from "next/server";
import { fetchDiscordCommunity } from "@/lib/live-data";

export const revalidate = 60;

export async function GET() {
  const data = await fetchDiscordCommunity();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
