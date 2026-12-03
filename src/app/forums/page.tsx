import type { Metadata } from "next";
import { listForumThreads } from "@/lib/db";
import { ForumsClient } from "@/components/forums/ForumsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forums",
  description:
    "Krypton Network community discussions, official announcements, BedWars & Lifesteal feedback, and upcoming mode ideas.",
};

export default async function ForumsPage() {
  const initialThreads = await listForumThreads({ sort: "latest" });
  return <ForumsClient initialThreads={initialThreads} />;
}
