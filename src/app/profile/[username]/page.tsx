import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicProfile } from "@/lib/db";
import { PublicProfileView } from "@/components/profile/PublicProfileView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(decodeURIComponent(username));
  if (!profile) {
    return { title: "Member Not Found" };
  }
  return {
    title: `${profile.displayName} (@${profile.username})`,
    description: profile.bio || `View ${profile.displayName}'s Krypton Network profile.`,
  };
}

export default async function PublicMemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(decodeURIComponent(username));
  if (!profile) {
    notFound();
  }
  return <PublicProfileView profile={profile} />;
}
