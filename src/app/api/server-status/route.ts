import { NextResponse } from "next/server";
import { fetchServerStatus } from "@/lib/live-data";

export const revalidate = 60;

export async function GET() {
  const data = await fetchServerStatus();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  });
}
