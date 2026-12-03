"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  ExternalLink,
  Mail,
  MessageSquare,
  Play,
  X,
  Youtube,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { LiveYouTubeData, YouTubeVideoItem } from "@/types/krypton";
import { McAvatar } from "@/components/McAvatar";
import { useLiveData } from "@/components/LiveDataProvider";
import { formatShortDate } from "@/lib/format";
import {
  AAA_EASE,
  AnimatedCounter,
  MagneticButton,
  PageTransition,
  ScrollReveal,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export function AboutClient({
  initialYouTube,
}: {
  initialYouTube: LiveYouTubeData;
}) {
  const { discord } = useLiveData();
  const [activeVideo, setActiveVideo] = useState<YouTubeVideoItem | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeVideo]);

  // Scroll-drawing spine for Evolution Timeline
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 78%", "end 55%"],
  });
  const smoothTimeline = useSpring(timelineProgress, {
    stiffness: 180,
    damping: 28,
  });

  const liveCount = siteConfig.gameModes.filter((m) => m.kind === "live").length;
  const upcomingCount = siteConfig.gameModes.filter(
    (m) => m.kind === "upcoming"
  ).length;

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ====================================================================
          SECTION 1: CREATOR HERO WITH 3D FULL-BODY SKIN + HOLOGRAPHIC FLOOR RING
      ==================================================================== */}
      <ScrollReveal>
        <SpotlightCard
          accent="#00D2FF"
          lift={false}
          className="overflow-hidden p-7 sm:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(0,210,255,0.16) 0%, rgba(139,92,246,0.14) 50%, transparent 72%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono-tech text-xs text-slate-300">
                <span>Founder of Krypton Network</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span className="text-rose-300">
                  {siteConfig.youtubeHandle}
                </span>
              </div>

              <h1 className="display-heading mt-5 text-4xl font-bold leading-tight text-[#F5F7FA] sm:text-5xl lg:text-6xl">
                {siteConfig.creatorName}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Gaming content creator behind over{" "}
                <span className="font-semibold text-[#F5F7FA]">
                  {siteConfig.subscriberCountFull} YouTube subscribers
                </span>
                , building a responsive, fair-play Minecraft network where
                viewers can team up and play beyond the screen.
              </p>

              {/* Magnetic Creator CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <a
                    href={siteConfig.youtubeChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FF0033] px-5 py-3 font-display text-xs font-bold tracking-wide text-white shadow-[0_12px_30px_-8px_rgba(255,0,51,0.55)] transition hover:brightness-110"
                  >
                    <Youtube className="h-4 w-4" />
                    <span>Subscribe on YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                  </a>
                </MagneticButton>

                <MagneticButton>
                  <a
                    href={siteConfig.discordInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 font-display text-xs font-bold tracking-wide text-[#F5F7FA] transition hover:border-[#8B5CF6]/55 hover:bg-white/[0.08]"
                  >
                    <MessageSquare className="h-4 w-4 text-[#8B5CF6]" />
                    <span>Join Official Discord</span>
                  </a>
                </MagneticButton>

                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 py-3 font-mono-tech text-xs text-slate-300 transition hover:border-[#00D2FF]/45 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 text-[#00D2FF]" />
                  <span>{siteConfig.contactEmail}</span>
                </a>
              </div>
            </div>

            {/* Right: 3D-Tilting Full-Body Skin Render + Glowing Holographic Floor Ring */}
            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <SpotlightCard
                accent="#E83BF5"
                tilt
                className="flex flex-col items-center px-12 py-8"
              >
                <div className="relative flex flex-col items-center">
                  <motion.div
                    animate={{ y: [0, -7, 0] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative z-10"
                  >
                    <McAvatar
                      username={siteConfig.creatorName}
                      variant="body"
                      size={92}
                    />
                  </motion.div>

                  {/* Glowing Holographic Floor Ring */}
                  <div
                    aria-hidden="true"
                    className="mt-1 h-4 w-28 rounded-full border border-[#00D2FF]/50 bg-[#00D2FF]/20 blur-[1px]"
                    style={{
                      boxShadow:
                        "0 0 24px rgba(0,210,255,0.55), 0 0 40px rgba(232,59,245,0.35)",
                    }}
                  />
                </div>

                <p className="mt-4 font-mono-tech text-xs font-semibold text-[#F5F7FA]">
                  {siteConfig.creatorName}
                </p>
                <p className="font-mono-tech text-[11px] text-slate-500">
                  Owner • {siteConfig.serverIp}
                </p>
              </SpotlightCard>
            </div>
          </div>

          {/* Animated Real-World Metrics Strip (Updated to 4 Live / 4 Next!) */}
          <div className="relative z-10 mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                <AnimatedCounter
                  value={siteConfig.subscriberCountNumber}
                  compactK
                  suffix="+"
                />
              </p>
              <p className="mt-1 text-xs text-slate-400">YouTube Subscribers</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                {discord?.live && discord.memberCount !== null ? (
                  <AnimatedCounter value={discord.memberCount} />
                ) : (
                  "Live"
                )}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Discord Community Members
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                {liveCount} Live / {upcomingCount} Next
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Active & Upcoming Realms
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-emerald-400 sm:text-3xl">
                <AnimatedCounter value={100} suffix="%" />
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Community-First & Non-P2W
              </p>
            </div>
          </div>
        </SpotlightCard>
      </ScrollReveal>

      {/* ====================================================================
          SECTION 2: AUTHENTIC FOUNDER STORY
      ==================================================================== */}
      <ScrollReveal className="mt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
              The Story
            </p>
            <h2 className="display-heading mt-2 text-3xl font-bold leading-snug text-[#F5F7FA]">
              Why I Built Krypton Network
            </h2>
          </div>

          <div className="space-y-5 text-[15px] leading-[1.75] text-slate-300 lg:col-span-8">
            <p>
              Growing <strong className="text-[#F5F7FA]">ZXP_GAMING</strong>{" "}
              past{" "}
              <strong className="text-[#F5F7FA]">
                {siteConfig.subscriberCountFull} subscribers
              </strong>{" "}
              through Minecraft challenges, Roblox videos, and community
              livestreams taught me one thing fast: the best moments never
              happen alone on screen — they happen when viewers can jump in,
              team up, and play together.
            </p>
            <p>
              Whenever we ran viewer games or tried to play Survival, Lifesteal,
              or BedWars together on public servers, we kept running into laggy
              lobbies, inconsistent knockback, or pay-to-win perks that spoiled
              fair matches for everyone.
            </p>
            <p>
              That is why Krypton Network exists.{" "}
              <span className="font-mono-tech text-sm text-[#00D2FF]">
                {siteConfig.serverIp}
              </span>{" "}
              is built to be our community&apos;s dedicated home — supporting{" "}
              <strong className="text-[#F5F7FA]">
                {siteConfig.supportedVersions}
              </strong>{" "}
              with Survival SMP, Lifesteal SMP, BedWars (1v1–4v4), and SkyWars
              live today, plus Duels, Creative, SkyBlock, Parkour &amp; Events,
              and PvP actively taking shape alongside your votes.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* ====================================================================
          SECTION 3: REAL YOUTUBE VIDEOS SHOWCASE (SPOTLIGHT + ZOOM + PULSE PLAY)
      ==================================================================== */}
      <section className="mt-20 border-t border-white/[0.08] pt-14">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Latest Uploads — {siteConfig.youtubeHandle}
              </p>
              <h2 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA]">
                Watch on YouTube
              </h2>
            </div>

            <a
              href={siteConfig.youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-300 transition hover:text-white"
            >
              <span>Open {siteConfig.youtubeHandle}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </ScrollReveal>

        {initialYouTube.live && initialYouTube.videos.length > 0 ? (
          <StaggerContainer className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {initialYouTube.videos.map((video) => (
              <StaggerItem key={video.videoId}>
                <SpotlightCard
                  accent="#FF0033"
                  tilt
                  onClick={() => setActiveVideo(video)}
                  className="h-full cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover/spot:scale-[1.06]"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover/spot:bg-black/45">
                      <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white backdrop-blur-md transition duration-300 group-hover/spot:scale-110 group-hover/spot:border-[#FF0033] group-hover/spot:bg-[#FF0033] group-hover/spot:shadow-[0_0_28px_rgba(255,0,51,0.65)]">
                        <Play className="ml-0.5 h-5 w-5 fill-white" />
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-[#F5F7FA] transition-colors group-hover/spot:text-[#00D2FF]">
                      {video.title}
                    </p>
                    <p className="mt-2 font-mono-tech text-[11px] text-slate-500">
                      Published {formatShortDate(video.published)}
                    </p>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/[0.09] bg-[#090C16] p-7 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF0033]/15 text-[#FF4D4D]">
                <Youtube className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#F5F7FA]">
                  Watch Latest Uploads Directly on YouTube
                </h3>
                <p className="mt-0.5 text-sm text-slate-400">
                  Browse Minecraft, Roblox, and Krypton Network videos on{" "}
                  {siteConfig.youtubeHandle}.
                </p>
              </div>
            </div>
            <a
              href={siteConfig.youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FF0033] px-5 py-2.5 font-display text-xs font-bold text-white"
            >
              <span>Visit Channel</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </section>

      {/* ====================================================================
          SECTION 4: SCROLL-DRAWING EVOLUTION TIMELINE
      ==================================================================== */}
      <section
        ref={timelineRef}
        className="mt-20 border-t border-white/[0.08] pt-14"
      >
        <ScrollReveal>
          <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Journey & Roadmap
          </p>
          <h2 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA]">
            How Krypton Network Evolved
          </h2>
        </ScrollReveal>

        <div className="relative mt-12">
          {/* Desktop Horizontal Scroll-Drawing Glowing Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[5px] hidden h-[2px] bg-white/[0.08] lg:block"
          >
            <motion.div
              style={{ scaleX: smoothTimeline, transformOrigin: "0% 50%" }}
              className="h-full w-full bg-gradient-to-r from-[#00D2FF] via-[#8B5CF6] to-[#E83BF5] shadow-[0_0_14px_rgba(0,210,255,0.65)]"
            />
          </div>

          {/* Mobile/Tablet Vertical Scroll-Drawing Glowing Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-[4px] top-2 w-[2px] bg-white/[0.08] lg:hidden"
          >
            <motion.div
              style={{ scaleY: smoothTimeline, transformOrigin: "50% 0%" }}
              className="h-full w-full bg-gradient-to-b from-[#00D2FF] via-[#8B5CF6] to-[#E83BF5]"
            />
          </div>

          <StaggerContainer className="grid grid-cols-1 gap-8 pl-6 lg:grid-cols-4 lg:gap-6 lg:pl-0">
            {siteConfig.roadmap.map((step, idx) => (
              <StaggerItem key={step.phase} className="relative lg:pt-7">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] top-1.5 h-3 w-3 rounded-full border-2 border-[#05070D] lg:left-0 lg:top-0 ${
                    step.status === "Live Now"
                      ? "bg-emerald-400 shadow-[0_0_14px_#34D399]"
                      : step.status === "In Progress"
                      ? "bg-[#00D2FF] shadow-[0_0_14px_#00D2FF]"
                      : "bg-[#8B5CF6] shadow-[0_0_10px_#8B5CF6]"
                  }`}
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs text-slate-500">
                    {step.phase}
                  </span>
                  <span
                    className={`font-mono-tech text-[10px] font-semibold uppercase ${
                      step.status === "Live Now"
                        ? "text-emerald-400"
                        : step.status === "In Progress"
                        ? "text-[#00D2FF]"
                        : "text-slate-400"
                    }`}
                  >
                    {step.status}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-base font-bold text-[#F5F7FA]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>

                {idx === 3 && (
                  <Link
                    href="/#modes"
                    className="mt-3 inline-flex items-center gap-1 font-mono-tech text-xs text-[#00D2FF] transition hover:text-white"
                  >
                    Vote on next mode <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: CORE NETWORK PRINCIPLES (STAGGER + HOVER HAIRLINE GLOW)
      ==================================================================== */}
      <section className="mt-20 border-t border-white/[0.08] pt-14">
        <ScrollReveal>
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Standards
              </p>
              <h2 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA]">
                Core Network Principles
              </h2>
            </div>
            <Link
              href="/apply"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00D2FF] transition hover:text-white"
            >
              <span>Join the Krypton Team</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 divide-y divide-white/[0.08] md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {siteConfig.principles.map((p, idx) => (
            <StaggerItem
              key={p.index}
              className={`group relative py-6 transition-colors lg:py-3 ${
                idx > 0 ? "lg:pl-7" : ""
              } ${idx < siteConfig.principles.length - 1 ? "lg:pr-7" : ""}`}
            >
              {/* Subtle Hover Hairline Glow Accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-4 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#00D2FF] to-[#E83BF5] transition-transform duration-300 group-hover:scale-x-100"
              />

              <span className="font-mono-tech text-xs text-slate-500 transition-colors group-hover:text-[#00D2FF]">
                {p.index}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-[#F5F7FA]">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {p.body}
              </p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* ====================================================================
          CINEMATIC EMBEDDED YOUTUBE PLAYER MODAL (SPRING MOTION)
      ==================================================================== */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#090C16] shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5">
                <p className="truncate font-display text-sm font-semibold text-[#F5F7FA]">
                  {activeVideo.title}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={activeVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                  >
                    YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                    aria-label="Close video"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
