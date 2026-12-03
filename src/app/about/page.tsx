import type { Metadata } from "next";
import { fetchYouTubeVideos } from "@/lib/live-data";
import { AboutClient } from "@/components/about/AboutClient";
import { siteConfig } from "@/config/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `About ${siteConfig.creatorName}`,
  description: `Meet ${siteConfig.creatorName} (${siteConfig.subscriberCountFull} YouTube subscribers), founder of Krypton Network — story, latest YouTube uploads, roadmap, and core principles.`,
};

export default async function AboutPage() {
  const youtubeData = await fetchYouTubeVideos();
  return <AboutClient initialYouTube={youtubeData} />;
}
