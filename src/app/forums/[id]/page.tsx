import { notFound } from "next/navigation";
import { getForumThread } from "@/lib/db";
import { ThreadDetailClient } from "@/components/forums/ThreadDetailClient";

export const dynamic = "force-dynamic";

export default async function ForumThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const thread = await getForumThread(id, true);
  if (!thread) notFound();

  return <ThreadDetailClient initialThread={thread} />;
}
