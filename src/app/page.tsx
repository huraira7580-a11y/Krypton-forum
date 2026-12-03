import { getModeVotes, listForumThreads } from "@/lib/db";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allThreads, initialModeVotes] = await Promise.all([
    listForumThreads({ sort: "latest" }),
    getModeVotes(),
  ]);

  const featuredAnnouncement =
    allThreads.find((t) => t.category === "Announcements" && t.pinned) ??
    allThreads[0] ??
    null;

  const recentDiscussions = allThreads
    .filter((t) => t.id !== featuredAnnouncement?.id)
    .slice(0, 5);

  return (
    <HomeClient
      featuredAnnouncement={featuredAnnouncement}
      recentDiscussions={recentDiscussions}
      initialModeVotes={initialModeVotes}
    />
  );
}
