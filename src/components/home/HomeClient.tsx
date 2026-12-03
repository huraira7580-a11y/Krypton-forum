"use client";

import Link from "next/link";
import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronsDown,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  Lock,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
  ThumbsUp,
  Users,
  Wifi,
  Youtube,
  Zap,
} from "lucide-react";
import { siteConfig, type StoreRankTier } from "@/config/site";
import type { ForumThread } from "@/types/krypton";
import { BrandLogo } from "@/components/BrandLogo";
import { McAvatar } from "@/components/McAvatar";
import { DiscordBannerVisual } from "@/components/DiscordBannerVisual";
import { RankBadge } from "@/components/RankBadge";
import { useToast } from "@/components/ToastProvider";
import { useLiveData } from "@/components/LiveDataProvider";
import { formatShortDate, getCategoryAccent, timeAgo } from "@/lib/format";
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

interface HomeClientProps {
  featuredAnnouncement: ForumThread | null;
  recentDiscussions: ForumThread[];
  initialModeVotes: Record<string, number>;
}

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const HERO_WORDS = ["Built", "for", "Real", "Competition."];

export function HomeClient({
  featuredAnnouncement,
  recentDiscussions,
  initialModeVotes,
}: HomeClientProps) {
  const { copyServerIp, showToast } = useToast();
  const { server, discord, serverLoading } = useLiveData();

  const [copied, setCopied] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  // Default selected mode on load: Survival (1st position)
  const [activeModeId, setActiveModeId] = useState<string>("survival");
  const [modeVotes, setModeVotes] = useState<Record<string, number>>(
    initialModeVotes
  );
  const [votedModes, setVotedModes] = useState<Record<string, boolean>>({});
  const [plusOnePop, setPlusOnePop] = useState<Record<string, number>>({});
  const [votingId, setVotingId] = useState<string | null>(null);

  // Default selected Prestige Rank: KRYPTON (4th flagship tier on the right)
  const [selectedRankId, setSelectedRankId] =
    useState<StoreRankTier["id"]>("krypton");

  // Center logo 3D mouse tilt ONLY (peripheral cards use isolated GPU sine float — zero mouse fight)
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const logoParallaxY = useTransform(scrollYProgress, [0, 1], [0, 46]);

  const mouseNormX = useMotionValue(0);
  const mouseNormY = useMotionValue(0);
  const smoothX = useSpring(mouseNormX, { stiffness: 160, damping: 24 });
  const smoothY = useSpring(mouseNormY, { stiffness: 160, damping: 24 });
  const logoRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const logoRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseNormX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseNormY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMouseLeave = () => {
    mouseNormX.set(0);
    mouseNormY.set(0);
  };

  const handleCopy = () => {
    copyServerIp();
    setCopied(true);
    setBurstKey((k) => k + 1);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVoteMode = async (modeId: string) => {
    if (votingId) return;
    const already = Boolean(votedModes[modeId]);
    const delta: 1 | -1 = already ? -1 : 1;

    setVotingId(modeId);
    setVotedModes((prev) => ({ ...prev, [modeId]: !already }));
    setModeVotes((prev) => ({
      ...prev,
      [modeId]: Math.max(0, (prev[modeId] ?? 0) + delta),
    }));
    if (!already) {
      setPlusOnePop((prev) => ({
        ...prev,
        [modeId]: (prev[modeId] ?? 0) + 1,
      }));
    }

    try {
      const res = await fetch("/api/mode-votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modeId, delta }),
      });
      if (res.ok) {
        const data = (await res.json()) as { votes: Record<string, number> };
        setModeVotes(data.votes);
        if (!already) {
          showToast("Vote recorded", {
            description: "Your priority vote has been saved to the roadmap.",
            kind: "success",
          });
        }
      }
    } catch {
      setVotedModes((prev) => ({ ...prev, [modeId]: already }));
    } finally {
      setVotingId(null);
    }
  };

  const liveModes = siteConfig.gameModes.filter((m) => m.kind === "live");
  const upcomingModes = siteConfig.gameModes.filter(
    (m) => m.kind === "upcoming"
  );
  const activeMode =
    siteConfig.gameModes.find((m) => m.id === activeModeId) ??
    siteConfig.gameModes[0];

  const selectedRank =
    siteConfig.storeRanks.find((r) => r.id === selectedRankId) ??
    siteConfig.storeRanks[3];

  const isServerOnline = server?.online ?? false;
  const onlinePlayers = server?.players.online ?? 0;

  return (
    <PageTransition>
      {/* ====================================================================
          SECTION 3.1: SPATIAL CINEMATIC HERO (ZERO-JITTER NESTED PERIPHERALS)
      ==================================================================== */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative flex min-h-[89vh] flex-col justify-between overflow-hidden pb-10 pt-8 sm:pb-14 sm:pt-12"
      >
        {/* Receding Perspective Horizon Grid & Cosmic Horizon Arc */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-15%] bottom-[-12%] h-[44vh] overflow-hidden opacity-75"
        >
          <div className="hero-perspective-grid h-[150%] w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 h-40 w-[85%] max-w-5xl -translate-x-1/2 rounded-t-full opacity-45 blur-2xl"
          style={{
            background:
              "radial-gradient(ellipse at bottom, rgba(0,210,255,0.22) 0%, rgba(139,92,246,0.14) 48%, transparent 75%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#00D2FF]/35 to-transparent"
        />

        {/* Architectural Corner HUD Framing (Desktop lg+) */}
        <div className="pointer-events-none mx-auto hidden w-full max-w-7xl items-start justify-between px-6 lg:flex">
          <div className="flex items-start gap-3">
            <span className="h-5 w-5 border-l border-t border-white/15" />
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-slate-500">
              <p className="text-slate-400">SYS // KRYPTON NETWORK</p>
              <p className="mt-0.5">NODE: {siteConfig.serverIp.toUpperCase()}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-right">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-slate-500">
              <p className="text-slate-400">
                SEASON 01 • {siteConfig.shortVersions.toUpperCase()}
              </p>
              <p className="mt-0.5">
                {liveModes.length} CORE REALMS • {upcomingModes.length} IN
                DEVELOPMENT
              </p>
            </div>
            <span className="h-5 w-5 border-r border-t border-white/15" />
          </div>
        </div>

        {/* Center Viewport + 4 Peripheral Spatial Micro-Widgets (Strictly Nested Wrappers: Zero Jitter) */}
        <div className="relative mx-auto my-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
          {/* 1. LEFT-TOP FLOATING WIDGET: 4 Core Realms Live + 5 Upcoming */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: AAA_EASE }}
            className="absolute left-4 top-4 z-20 hidden w-56 xl:block 2xl:left-8"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 5.0,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="will-change-transform"
            >
              <a
                href="#modes"
                className="block rounded-2xl border border-white/[0.09] bg-[#080C18]/85 p-3.5 backdrop-blur-xl transition-[border-color,box-shadow] duration-200 hover:border-[#00D2FF]/45 hover:shadow-[0_0_24px_rgba(0,210,255,0.14)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    Active Realms
                  </span>
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono-tech text-[10px] text-[#00D2FF]">
                    +{upcomingModes.length} Upcoming
                  </span>
                </div>
                <p className="mt-1.5 font-display text-sm font-bold text-[#F5F7FA]">
                  {liveModes.length} Core Realms Live
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {liveModes.map((m) => (
                    <span
                      key={m.id}
                      title={m.name}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 font-mono-tech text-[10px] text-slate-300"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: m.accent }}
                      />
                      <span className="truncate">{m.name}</span>
                    </span>
                  ))}
                </div>
              </a>
            </motion.div>
          </motion.div>

          {/* 2. LEFT-MID FLOATING WIDGET: Gateway Node */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.28, ease: AAA_EASE }}
            className="absolute left-4 top-[48%] z-20 hidden w-56 xl:block 2xl:left-8"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 5.6,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="will-change-transform"
            >
              <Link
                href="/status"
                className="block rounded-2xl border border-white/[0.09] bg-[#080C18]/85 p-3.5 backdrop-blur-xl transition-[border-color,box-shadow] duration-200 hover:border-[#00D2FF]/45 hover:shadow-[0_0_24px_rgba(0,210,255,0.14)]"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-slate-400">
                    <Wifi className="h-3 w-3 text-[#00D2FF]" />
                    Gateway Node
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono-tech text-[10px] font-semibold ${
                      isServerOnline ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isServerOnline ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                    />
                    {serverLoading
                      ? "Probing"
                      : isServerOnline
                      ? "Online"
                      : "Standby"}
                  </span>
                </div>
                <p className="mt-1.5 font-mono-tech text-xs font-semibold text-[#F5F7FA]">
                  {siteConfig.serverIp}
                </p>
                <p className="mt-1 font-mono-tech text-[10.5px] text-slate-500">
                  {server?.latencyMs
                    ? `API response: ${server.latencyMs} ms`
                    : siteConfig.shortVersions}
                </p>
              </Link>
            </motion.div>
          </motion.div>

          {/* 3. RIGHT-TOP FLOATING WIDGET: Discord Server */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.36, ease: AAA_EASE }}
            className="absolute right-4 top-4 z-20 hidden w-56 xl:block 2xl:right-8"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 6.2,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="will-change-transform"
            >
              <a
                href={siteConfig.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl border border-white/[0.09] bg-[#080C18]/85 p-3.5 backdrop-blur-xl transition-[border-color,box-shadow] duration-200 hover:border-[#5865F2]/55 hover:shadow-[0_0_24px_rgba(88,101,242,0.18)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    Discord Server
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    {discord?.live && discord.onlineCount !== null
                      ? `${discord.onlineCount.toLocaleString()} online`
                      : "Live"}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-sm font-bold text-[#F5F7FA]">
                  {discord?.live && discord.memberCount !== null
                    ? `${discord.memberCount.toLocaleString()} Members`
                    : "Join Krypton Discord"}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 font-mono-tech text-[10.5px] text-[#8EA1FF]">
                  discord.gg/{siteConfig.discordInviteCode}{" "}
                  <ExternalLink className="h-2.5 w-2.5" />
                </p>
              </a>
            </motion.div>
          </motion.div>

          {/* 4. RIGHT-MID FLOATING WIDGET: Creator Highlight (70K+ Subs) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.44, ease: AAA_EASE }}
            className="absolute right-4 top-[48%] z-20 hidden w-56 xl:block 2xl:right-8"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 6.8,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="will-change-transform"
            >
              <Link
                href="/about"
                className="flex items-center gap-3 rounded-2xl border border-white/[0.09] bg-[#080C18]/85 p-3.5 backdrop-blur-xl transition-[border-color,box-shadow] duration-200 hover:border-rose-400/45 hover:shadow-[0_0_24px_rgba(251,113,133,0.14)]"
              >
                <McAvatar
                  username={siteConfig.creatorName}
                  size={36}
                  className="rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xs font-bold text-[#F5F7FA]">
                    {siteConfig.creatorName}
                  </p>
                  <p className="mt-0.5 font-mono-tech text-[10.5px] text-rose-300">
                    {siteConfig.subscriberCountShort} Subs • Founder →
                  </p>
                </div>
              </Link>
            </motion.div>
          </motion.div>

          {/* CENTER MONUMENTAL FOCAL POINT */}
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            {/* Dual Counter-Rotating Orbital Energy Rings + Floating Transparent Logo */}
            <motion.div
              style={{
                y: logoParallaxY,
                rotateX: logoRotateX,
                rotateY: logoRotateY,
                transformPerspective: 900,
              }}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: AAA_EASE }}
              className="relative mb-7 flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(0,210,255,0.26) 0%, rgba(139,92,246,0.18) 50%, rgba(232,59,245,0.14) 78%, transparent 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="animate-orbit-slow pointer-events-none absolute inset-0 rounded-full border border-cyan-400/20"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#00D2FF] shadow-[0_0_10px_#00D2FF]" />
              </div>
              <div
                aria-hidden="true"
                className="animate-orbit-reverse pointer-events-none absolute inset-3.5 rounded-full border border-dashed border-fuchsia-500/20"
              >
                <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#E83BF5] shadow-[0_0_10px_#E83BF5]" />
              </div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="will-change-transform"
              >
                <BrandLogo size={108} floatingGlow />
              </motion.div>
            </motion.div>

            {/* Live Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: AAA_EASE }}
              className="mb-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-full border border-white/[0.1] bg-[#090C16]/85 px-4 py-1.5 text-xs text-slate-300 backdrop-blur-xl"
            >
              <Link
                href="/status"
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                      serverLoading
                        ? "bg-slate-400"
                        : isServerOnline
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      serverLoading
                        ? "bg-slate-400"
                        : isServerOnline
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                </span>
                <span className="font-mono-tech text-[11px]">
                  {serverLoading
                    ? "Checking server..."
                    : isServerOnline
                    ? `${onlinePlayers.toLocaleString()} playing now`
                    : "Standby / Maintenance"}
                </span>
              </Link>

              {discord?.live && discord.onlineCount !== null && (
                <>
                  <span className="h-3 w-px bg-white/15" />
                  <a
                    href={siteConfig.discordInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-300 transition hover:text-[#00D2FF]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D2FF]" />
                    {discord.onlineCount.toLocaleString()} online on Discord
                  </a>
                </>
              )}
            </motion.div>

            {/* Staggered Word Reveal Headline */}
            <h1 className="display-heading text-4xl font-bold leading-[1.06] text-[#F5F7FA] sm:text-6xl lg:text-[72px]">
              {HERO_WORDS.map((word, idx) => {
                const isLast = idx === HERO_WORDS.length - 1;
                return (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.52,
                      delay: 0.12 + idx * 0.07,
                      ease: AAA_EASE,
                    }}
                    className={`inline-block ${
                      isLast ? "relative" : "mr-[0.26em]"
                    }`}
                  >
                    {word}
                    {isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#00D2FF] via-[#8B5CF6] to-[#E83BF5] opacity-90"
                      />
                    )}
                  </motion.span>
                );
              })}
            </h1>

            {/* Crisp Readable Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: AAA_EASE }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              Custom Survival, high-stakes Lifesteal, tactical BedWars, and
              rapid SkyWars — full{" "}
              <span className="font-medium text-[#F5F7FA]">
                {siteConfig.shortVersions}
              </span>{" "}
              compatibility and an active community led by{" "}
              <Link
                href="/about"
                className="font-semibold text-[#F5F7FA] underline decoration-white/25 underline-offset-4 transition hover:decoration-[#00D2FF]"
              >
                {siteConfig.creatorName}
              </Link>
              .
            </motion.p>

            {/* Signature Command Dock */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.42, ease: AAA_EASE }}
              className="mt-9 w-full max-w-3xl"
            >
              <SpotlightCard
                accent="#00D2FF"
                lift={false}
                className="p-2.5 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
              >
                <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#05070D]/90 px-4 py-3">
                    <div className="text-left">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tech text-base font-semibold text-[#F5F7FA] sm:text-lg">
                          {siteConfig.serverIp}
                        </span>
                        <span className="hidden rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono-tech text-[10px] text-slate-300 sm:inline">
                          {siteConfig.shortVersions}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {siteConfig.supportedVersions} • Full ViaVersion Support
                      </p>
                    </div>

                    <div className="relative">
                      <MagneticButton maxPull={4}>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono-tech text-xs font-semibold transition ${
                            copied
                              ? "border border-emerald-400/45 bg-emerald-400/15 text-emerald-300"
                              : "border border-[#00D2FF]/45 bg-[#00D2FF]/12 text-[#00D2FF] hover:bg-[#00D2FF]/20"
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy IP</span>
                            </>
                          )}
                        </button>
                      </MagneticButton>

                      {burstKey > 0 && (
                        <div
                          key={burstKey}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2"
                        >
                          {BURST_ANGLES.map((deg, idx) => {
                            const rad = (deg * Math.PI) / 180;
                            return (
                              <motion.span
                                key={deg}
                                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                                animate={{
                                  x: Math.cos(rad) * 34,
                                  y: Math.sin(rad) * 34,
                                  opacity: 0,
                                  scale: 0.2,
                                }}
                                transition={{ duration: 0.55, ease: "easeOut" }}
                                className="absolute h-1.5 w-1.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    idx % 2 === 0 ? "#00D2FF" : "#34D399",
                                }}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                    <div className="flex items-center gap-2">
                      <MagneticButton className="flex-1 md:flex-none">
                        <a
                          href={siteConfig.discordInviteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#8B5CF6]/50 hover:bg-white/[0.08]"
                        >
                          <MessageSquare className="h-4 w-4 text-[#8B5CF6]" />
                          <span>Join Discord</span>
                        </a>
                      </MagneticButton>

                      <MagneticButton
                        sheen={false}
                        className="flex-1 md:flex-none"
                      >
                        <a
                          href={siteConfig.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="store-cta-button flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-xs font-bold tracking-wide"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          <span>Visit Store</span>
                        </a>
                      </MagneticButton>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>

              {/* Mobile & Tablet (< xl) 2x2 Live Telemetry Bento Strip — surfaces all 4 peripheral cards cleanly without overlap */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.5, ease: AAA_EASE }}
                className="mt-4 grid w-full max-w-3xl grid-cols-2 gap-2.5 text-left sm:gap-3 xl:hidden"
              >
                <a
                  href="#modes"
                  className="flex min-h-[72px] flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#080C18]/88 p-3.5 backdrop-blur-xl transition active:scale-[0.98] hover:border-[#00D2FF]/40"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                      Realms
                    </span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono-tech text-[9.5px] text-[#00D2FF]">
                      +{upcomingModes.length} Next
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-xs font-bold text-[#F5F7FA] sm:text-sm">
                    {liveModes.length} Live / {upcomingModes.length} Upcoming
                  </p>
                </a>

                <a
                  href={siteConfig.discordInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[72px] flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#080C18]/88 p-3.5 backdrop-blur-xl transition active:scale-[0.98] hover:border-[#5865F2]/50"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                      Discord
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[9.5px] text-emerald-400">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      {discord?.live && discord.onlineCount !== null
                        ? `${discord.onlineCount.toLocaleString()} on`
                        : "Live"}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-display text-xs font-bold text-[#F5F7FA] sm:text-sm">
                    {discord?.live && discord.memberCount !== null
                      ? `${discord.memberCount.toLocaleString()} Members`
                      : "Join Discord"}
                  </p>
                </a>

                <Link
                  href="/status"
                  className="flex min-h-[72px] flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#080C18]/88 p-3.5 backdrop-blur-xl transition active:scale-[0.98] hover:border-[#00D2FF]/40"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                      <Wifi className="h-3 w-3 text-[#00D2FF]" />
                      Gateway
                    </span>
                    <span
                      className={`font-mono-tech text-[9.5px] font-semibold ${
                        isServerOnline ? "text-emerald-400" : "text-amber-300"
                      }`}
                    >
                      {serverLoading
                        ? "Probing"
                        : isServerOnline
                        ? "Online"
                        : "Standby"}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-mono-tech text-[11px] font-semibold text-[#F5F7FA] sm:text-xs">
                    {server?.latencyMs
                      ? `${server.latencyMs} ms • ${siteConfig.shortVersions}`
                      : siteConfig.shortVersions}
                  </p>
                </Link>

                <Link
                  href="/about"
                  className="flex min-h-[72px] items-center gap-2.5 rounded-2xl border border-white/[0.09] bg-[#080C18]/88 p-3 backdrop-blur-xl transition active:scale-[0.98] hover:border-rose-400/40"
                >
                  <McAvatar
                    username={siteConfig.creatorName}
                    size={32}
                    className="rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-xs font-bold text-[#F5F7FA]">
                      {siteConfig.creatorName}
                    </p>
                    <p className="truncate font-mono-tech text-[10px] text-rose-300">
                      {siteConfig.subscriberCountShort} Subs
                    </p>
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>

        {/* Bottom Center Animated Scroll Indicator */}
        <motion.a
          href="#modes"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          className="relative z-10 mx-auto mt-2 inline-flex flex-col items-center gap-1.5 text-slate-500 transition hover:text-[#00D2FF]"
        >
          <span className="flex h-7 w-4 items-start justify-center rounded-full border border-white/20 p-1">
            <motion.span
              animate={{ y: [0, 8, 0], opacity: [1, 0.3, 1] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-1.5 w-1 rounded-full bg-[#00D2FF]"
            />
          </span>
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.2em]">
            Scroll to explore realms
          </span>
          <motion.span
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronsDown className="h-3.5 w-3.5" />
          </motion.span>
        </motion.a>
      </section>

      {/* ====================================================================
          SECTION 3.2: GAME MODES & ROADMAP (4 LIVE + 5 UPCOMING INCLUDING PVP)
      ==================================================================== */}
      <section
        id="modes"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="display-heading text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                Game Modes & Roadmap
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-400">
                Four core realms live on {siteConfig.serverIp}, plus five
                upcoming realms shaped directly by community priority votes.
              </p>
            </div>
            <Link
              href="/status"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-400 transition hover:text-[#00D2FF]"
            >
              <span>Inspect live server telemetry</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Mode Selector Rail */}
          <div className="space-y-5 lg:col-span-4 lg:space-y-6">
            {/* 4 Active Realms */}
            <div className="relative">
              <p className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Active Realms ({liveModes.length})
              </p>
              <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 pr-6 lg:flex-col lg:overflow-visible lg:pb-0 lg:pr-0">
                {liveModes.map((mode) => {
                  const selected = activeMode.id === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveModeId(mode.id)}
                      className={`group relative flex min-h-[44px] shrink-0 snap-start items-center justify-between gap-3 overflow-hidden rounded-xl border px-4 py-2.5 text-left transition-colors lg:py-3 ${
                        selected
                          ? "border-white/20 text-[#F5F7FA]"
                          : "border-white/[0.06] bg-white/[0.015] text-slate-400 hover:border-white/14 hover:text-slate-200"
                      }`}
                    >
                      {selected && (
                        <>
                          <motion.span
                            layoutId="active-mode-indicator"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 -z-10"
                            style={{
                              background: `linear-gradient(90deg, ${mode.accent}24 0%, rgba(255,255,255,0.04) 100%)`,
                            }}
                          />
                          <motion.span
                            layoutId="active-mode-leftbar"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full"
                            style={{
                              backgroundColor: mode.accent,
                              boxShadow: `0 0 12px ${mode.accent}`,
                            }}
                          />
                        </>
                      )}

                      <span className="flex items-center gap-2.5 lg:gap-3">
                        <span
                          className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                          style={{
                            backgroundColor: mode.accent,
                            boxShadow: selected
                              ? `0 0 12px ${mode.accent}`
                              : "none",
                          }}
                        />
                        <span className="font-display text-sm font-semibold">
                          {mode.name}
                        </span>
                      </span>
                      <span
                        className="font-mono-tech text-[10px] font-semibold uppercase"
                        style={{ color: selected ? mode.accent : "#34D399" }}
                      >
                        Live
                      </span>
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 top-6 w-8 bg-gradient-to-l from-[#05070D] to-transparent lg:hidden"
              />
            </div>

            {/* 5 Upcoming Realms (Duels, Creative, SkyBlock, Parkour & Events, PvP) */}
            <div className="relative">
              <p className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                In Development ({upcomingModes.length})
              </p>
              <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 pr-6 lg:flex-col lg:overflow-visible lg:pb-0 lg:pr-0">
                {upcomingModes.map((mode) => {
                  const selected = activeMode.id === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveModeId(mode.id)}
                      className={`group relative flex min-h-[44px] shrink-0 snap-start items-center justify-between gap-3 overflow-hidden rounded-xl border px-4 py-2.5 text-left transition-colors lg:py-3 ${
                        selected
                          ? "border-white/20 text-[#F5F7FA]"
                          : "border-white/[0.06] bg-white/[0.015] text-slate-400 hover:border-white/14 hover:text-slate-200"
                      }`}
                    >
                      {selected && (
                        <>
                          <motion.span
                            layoutId="active-mode-indicator"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 -z-10"
                            style={{
                              background: `linear-gradient(90deg, ${mode.accent}24 0%, rgba(255,255,255,0.04) 100%)`,
                            }}
                          />
                          <motion.span
                            layoutId="active-mode-leftbar"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full"
                            style={{
                              backgroundColor: mode.accent,
                              boxShadow: `0 0 12px ${mode.accent}`,
                            }}
                          />
                        </>
                      )}

                      <span className="flex items-center gap-2.5 lg:gap-3">
                        <Lock
                          className="h-3.5 w-3.5"
                          style={{ color: mode.accent }}
                        />
                        <span className="font-display text-sm font-semibold">
                          {mode.name}
                        </span>
                      </span>
                      <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono-tech text-[9.5px] uppercase text-slate-400">
                        Upcoming
                      </span>
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 top-6 w-8 bg-gradient-to-l from-[#05070D] to-transparent lg:hidden"
              />
            </div>
          </div>

          {/* Right Large Showcase Viewport */}
          <div className="lg:col-span-8">
            <SpotlightCard
              accent={activeMode.accent}
              lift={false}
              className="min-h-[490px] p-6 sm:p-10"
            >
              <motion.div
                aria-hidden="true"
                animate={{
                  background: `radial-gradient(circle, ${activeMode.glowRgba} 0%, transparent 70%)`,
                }}
                transition={{ duration: 0.55 }}
                className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full blur-3xl"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.id}
                  initial={{ opacity: 0, x: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: -16, filter: "blur(4px)" }}
                  transition={{ duration: 0.34, ease: AAA_EASE }}
                  className="relative z-10 flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase"
                          style={{
                            color: activeMode.accent,
                            backgroundColor: `${activeMode.accent}1C`,
                            border: `1px solid ${activeMode.accent}4D`,
                          }}
                        >
                          {activeMode.kind === "upcoming" ? (
                            <>
                              <Lock className="h-3 w-3" />
                              UPCOMING • {activeMode.devStage}
                            </>
                          ) : (
                            <>
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: activeMode.accent }}
                              />
                              ACTIVE REALM
                            </>
                          )}
                        </span>
                        <span className="font-mono-tech text-xs text-slate-500">
                          {activeMode.versionRange}
                        </span>
                      </div>

                      {activeMode.kind === "upcoming" && (
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-300">
                          <Flame className="h-3.5 w-3.5 text-[#E83BF5]" />
                          {(modeVotes[activeMode.id] ?? 0).toLocaleString()} hype
                          votes
                        </span>
                      )}
                    </div>

                    <h3 className="display-heading mt-6 text-3xl font-bold text-[#F5F7FA] sm:text-5xl">
                      {activeMode.name}
                    </h3>
                    <p
                      className="mt-2 font-display text-base font-semibold"
                      style={{ color: activeMode.accent }}
                    >
                      {activeMode.tagline}
                    </p>
                    <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300">
                      {activeMode.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {activeMode.formats.map((fmt) => (
                        <span
                          key={fmt}
                          className="rounded-lg border border-white/[0.1] bg-white/[0.035] px-3 py-1.5 font-mono-tech text-xs text-slate-200"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>

                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: {
                          transition: {
                            staggerChildren: 0.055,
                            delayChildren: 0.06,
                          },
                        },
                      }}
                      className="mt-7 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-2"
                    >
                      {activeMode.highlights.map((item) => (
                        <motion.div
                          key={item}
                          variants={{
                            hidden: { opacity: 0, y: 10 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.3, ease: AAA_EASE },
                            },
                          }}
                          className="flex items-start gap-2.5 text-sm text-slate-300"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: activeMode.accent,
                              boxShadow: `0 0 8px ${activeMode.accent}`,
                            }}
                          />
                          <span>{item}</span>
                        </motion.div>
                      ))}
                    </motion.div>

                    {activeMode.kind === "upcoming" &&
                      typeof activeMode.devProgress === "number" && (
                        <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#05070D]/75 p-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono-tech text-slate-400">
                              Development Progress — {activeMode.devStage}
                            </span>
                            <span
                              className="font-mono-tech font-semibold"
                              style={{ color: activeMode.accent }}
                            >
                              {activeMode.devProgress}%
                            </span>
                          </div>
                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${activeMode.devProgress}%` }}
                              transition={{ duration: 0.75, ease: AAA_EASE }}
                              className="liquid-shimmer relative h-full overflow-hidden rounded-full"
                              style={{ backgroundColor: activeMode.accent }}
                            />
                          </div>
                        </div>
                      )}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                    {activeMode.kind === "live" ? (
                      <>
                        <p className="font-mono-tech text-xs text-slate-400">
                          Ready on{" "}
                          <span className="text-[#F5F7FA]">
                            {siteConfig.serverIp}
                          </span>{" "}
                          ({siteConfig.shortVersions})
                        </p>
                        <MagneticButton>
                          <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-xs font-bold transition hover:brightness-110"
                            style={{
                              backgroundColor: activeMode.accent,
                              color:
                                activeMode.id === "lifesteal"
                                  ? "#FFFFFF"
                                  : "#05070D",
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy IP to Play {activeMode.name}</span>
                          </button>
                        </MagneticButton>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-slate-400">
                          Want {activeMode.name} prioritized next? Cast your
                          roadmap vote.
                        </p>
                        <div className="relative">
                          <MagneticButton>
                            <motion.button
                              type="button"
                              disabled={votingId === activeMode.id}
                              onClick={() => handleVoteMode(activeMode.id)}
                              whileTap={{ scale: 0.94 }}
                              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 font-display text-xs font-bold transition ${
                                votedModes[activeMode.id]
                                  ? "border-emerald-400/55 bg-emerald-400/15 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.2)]"
                                  : "border-white/20 bg-white/[0.06] text-[#F5F7FA] hover:border-[#00D2FF]/60 hover:bg-[#00D2FF]/15"
                              }`}
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                              <span>
                                {votedModes[activeMode.id]
                                  ? `Voted (${(
                                      modeVotes[activeMode.id] ?? 0
                                    ).toLocaleString()})`
                                  : `Vote for Early Release (${(
                                      modeVotes[activeMode.id] ?? 0
                                    ).toLocaleString()})`}
                              </span>
                            </motion.button>
                          </MagneticButton>

                          <AnimatePresence>
                            {plusOnePop[activeMode.id] ? (
                              <motion.span
                                key={plusOnePop[activeMode.id]}
                                initial={{ opacity: 1, y: 0, scale: 0.8 }}
                                animate={{ opacity: 0, y: -32, scale: 1.15 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                                className="pointer-events-none absolute -top-2 right-4 font-mono-tech text-xs font-bold text-emerald-400"
                              >
                                +1
                              </motion.span>
                            ) : null}
                          </AnimatePresence>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>
        </div>

        {/* 5-Column Upcoming Hype Vote Strip */}
        <StaggerContainer className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {upcomingModes.map((m) => {
            const count = modeVotes[m.id] ?? 0;
            const voted = Boolean(votedModes[m.id]);
            return (
              <StaggerItem key={m.id}>
                <SpotlightCard accent={m.accent} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveModeId(m.id)}
                      className="min-w-0 text-left"
                    >
                      <p className="truncate font-display text-sm font-semibold text-[#F5F7FA]">
                        {m.name}
                      </p>
                      <p className="truncate font-mono-tech text-[10px] text-slate-500">
                        {m.devStage}
                      </p>
                    </button>

                    <div className="relative">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleVoteMode(m.id)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold transition ${
                          voted
                            ? "border-[#00D2FF]/55 bg-[#00D2FF]/15 text-[#00D2FF]"
                            : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        <span>{count.toLocaleString()}</span>
                      </motion.button>
                      <AnimatePresence>
                        {plusOnePop[m.id] ? (
                          <motion.span
                            key={plusOnePop[m.id]}
                            initial={{ opacity: 1, y: 0 }}
                            animate={{ opacity: 0, y: -24 }}
                            transition={{ duration: 0.65 }}
                            className="pointer-events-none absolute -top-2 right-2 font-mono-tech text-[11px] font-bold text-emerald-400"
                          >
                            +1
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${m.devProgress ?? 30}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, ease: AAA_EASE }}
                      className="liquid-shimmer relative h-full overflow-hidden rounded-full"
                      style={{ backgroundColor: m.accent }}
                    />
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* ====================================================================
          SECTION 3.3: FROM THE COMMUNITY FORUMS (MC AVATAR + PROFILE LINKS)
      ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="display-heading text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                From the Community Forums
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Official patch notes, Survival & BedWars feedback, Lifesteal
                season rules, and player ideas.
              </p>
            </div>
            <Link
              href="/forums"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#00D2FF] transition hover:text-white"
            >
              <span>Browse All Forums</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {featuredAnnouncement && (
            <ScrollReveal className="lg:col-span-7">
              <Link
                href={`/forums/${featuredAnnouncement.id}`}
                className="group block h-full"
              >
                <SpotlightCard
                  accent="#00D2FF"
                  tilt
                  className="flex h-full flex-col justify-between p-7 sm:p-9"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-2 rounded-md border border-[#00D2FF]/40 bg-[#00D2FF]/10 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#00D2FF]">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00D2FF] opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00D2FF]" />
                        </span>
                        FEATURED
                      </span>
                      <span className="font-mono-tech text-xs text-slate-500">
                        {formatShortDate(featuredAnnouncement.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-bold leading-snug text-[#F5F7FA] transition-colors group-hover:text-[#00D2FF] sm:text-3xl">
                      {featuredAnnouncement.title}
                    </h3>

                    <p className="mt-4 line-clamp-4 text-[15px] leading-relaxed text-slate-400">
                      {featuredAnnouncement.content.replace(/[#*`>]/g, "")}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                    <div className="flex items-center gap-3">
                      <McAvatar
                        username={featuredAnnouncement.author}
                        customAvatarUrl={featuredAnnouncement.authorAvatarUrl}
                        size={38}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#F5F7FA]">
                            {featuredAnnouncement.author}
                          </span>
                          <RankBadge rank={featuredAnnouncement.rank} />
                        </div>
                        <p className="font-mono-tech text-[11px] text-slate-500">
                          {featuredAnnouncement.replies.length} replies •{" "}
                          {featuredAnnouncement.upvotes} upvotes
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5F7FA] transition-colors group-hover:text-[#00D2FF]">
                      <span>Read Full Post</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </ScrollReveal>
          )}

          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090C16]/85 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-slate-400">
                Active Discussions
              </p>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>

            <StaggerContainer className="divide-y divide-white/[0.06]">
              {recentDiscussions.map((thread) => {
                const catColor = getCategoryAccent(thread.category);
                return (
                  <StaggerItem key={thread.id}>
                    <Link
                      href={`/forums/${thread.id}`}
                      className="group relative block overflow-hidden px-5 py-4 transition-colors hover:bg-white/[0.03]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 transition-transform duration-200 group-hover:scale-y-100"
                        style={{ backgroundColor: catColor }}
                      />

                      <motion.div
                        whileHover={{ x: 5 }}
                        transition={{ duration: 0.18, ease: AAA_EASE }}
                        className="flex items-start gap-3.5"
                      >
                        <McAvatar
                          username={thread.author}
                          customAvatarUrl={thread.authorAvatarUrl}
                          size={34}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-[#F5F7FA] transition-colors group-hover:text-[#00D2FF]">
                            {thread.title}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="text-slate-300">
                              {thread.author}
                            </span>
                            <RankBadge rank={thread.rank} />
                            <span
                              className="font-mono-tech text-[10px]"
                              style={{ color: catColor }}
                            >
                              {thread.category}
                            </span>
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono-tech text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 text-slate-300 transition group-hover:border-[#00D2FF]/40 group-hover:text-[#00D2FF]">
                            {thread.replies.length} repl
                            {thread.replies.length === 1 ? "y" : "ies"}
                          </span>
                          <p className="mt-1">{timeAgo(thread.updatedAt)}</p>
                        </div>
                      </motion.div>
                    </Link>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3.4: PRESTIGE RANKS SHOWCASE (MVP -> SUPREME -> GOD -> KRYPTON)
      ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-gradient-to-br from-[#0D111F] via-[#090C16] to-[#060811] p-7 sm:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    100% Fair-Play
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-[#00D2FF]">
                    <Zap className="h-3.5 w-3.5" />
                    Instant Delivery
                  </span>
                </div>

                <h2 className="display-heading mt-4 text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                  Prestige Ranks & Cosmetics
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Hover or select any prestige tier below to preview how your
                  prefix looks live in Minecraft chat. Every purchase directly
                  powers dedicated Krypton hardware with zero pay-to-win perks.
                </p>
              </div>

              <MagneticButton sheen={false}>
                <a
                  href={siteConfig.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-cta-button inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-xs font-bold tracking-wide"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Open Official Store</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </MagneticButton>
            </div>

            {/* 4 Interactive 3D Foil Rank Cards: 1. MVP -> 2. SUPREME -> 3. GOD -> 4. KRYPTON (2x2 on mobile, 4-col on lg+) */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-4 lg:grid-cols-4">
              {siteConfig.storeRanks.map((tier) => {
                const isSelected = selectedRank.id === tier.id;
                return (
                  <SpotlightCard
                    key={tier.id}
                    accent={tier.flagship ? "#E83BF5" : tier.accent}
                    tilt
                    onMouseEnter={() => setSelectedRankId(tier.id)}
                    onClick={() => setSelectedRankId(tier.id)}
                    className={`cursor-pointer p-3.5 transition-all sm:p-5 ${
                      tier.flagship
                        ? "border-[#00D2FF]/35 shadow-[0_0_32px_rgba(232,59,245,0.16)]"
                        : ""
                    } ${isSelected ? "ring-1 ring-white/30" : ""}`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
                      style={{
                        background: `linear-gradient(90deg, ${tier.gradientFrom}, ${tier.gradientTo})`,
                      }}
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      <div className="absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.1] to-transparent transition-all duration-700 group-hover/spot:left-[140%]" />
                    </div>

                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono-tech text-[10.5px] font-bold sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs"
                            style={{
                              background: `linear-gradient(135deg, ${tier.gradientFrom}28, ${tier.gradientTo}28)`,
                              border: `1px solid ${tier.accent}60`,
                              color: tier.accent,
                              boxShadow: isSelected
                                ? `0 0 18px ${tier.glowRgba}`
                                : "none",
                            }}
                          >
                            {tier.flagship && (
                              <Crown className="h-3 w-3 text-[#E83BF5] sm:h-3.5 sm:w-3.5" />
                            )}
                            {tier.mythic && (
                              <Star className="h-3 w-3 text-amber-300 sm:h-3.5 sm:w-3.5" />
                            )}
                            {tier.badgeText}
                          </span>

                          {tier.flagship ? (
                            <span className="rounded bg-gradient-to-r from-[#00D2FF]/20 to-[#E83BF5]/20 px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold text-[#F5D0FE] sm:px-2 sm:text-[10px]">
                              ULTIMATE
                            </span>
                          ) : tier.mythic ? (
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold text-amber-300 sm:px-2 sm:text-[10px]">
                              MYTHIC
                            </span>
                          ) : (
                            <Sparkles
                              className="hidden h-4 w-4 opacity-60 sm:block"
                              style={{ color: tier.accent }}
                            />
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-base font-bold text-[#F5F7FA] sm:mt-4 sm:text-xl">
                          {tier.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400 sm:line-clamp-none sm:text-xs">
                          {tier.tagline}
                        </p>

                        <ul className="mt-3 space-y-1.5 border-t border-white/[0.07] pt-3 text-[11px] text-slate-300 sm:mt-4 sm:space-y-2 sm:pt-3.5 sm:text-xs">
                          {tier.perks.map((perk) => (
                            <li
                              key={perk}
                              className="flex items-start gap-1.5 leading-snug sm:gap-2"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: tier.accent }}
                              />
                              <span>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-1 border-t border-white/[0.06] pt-2.5 text-[10px] sm:mt-5 sm:pt-3 sm:text-[11px]">
                        <span className="hidden font-mono-tech text-slate-400 sm:inline">
                          {isSelected ? "Previewing below" : "Tap to preview"}
                        </span>
                        <a
                          href={siteConfig.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-semibold transition hover:underline"
                          style={{ color: tier.accent }}
                        >
                          <span>Store</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Live In-Game Minecraft Chat Preview Bar */}
            <div className="mt-6 rounded-2xl border border-white/[0.09] bg-[#05070D]/95 px-4 py-3.5 sm:px-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-wider text-slate-500">
                  <Terminal className="h-3.5 w-3.5 text-[#00D2FF]" />
                  <span>Live In-Game Chat Preview</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {siteConfig.storeRanks.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRankId(r.id)}
                      className={`rounded px-2 py-0.5 font-mono-tech text-[10px] font-semibold transition ${
                        selectedRank.id === r.id
                          ? "bg-white/[0.12] text-white"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2.5 min-h-[28px] rounded-lg border border-white/[0.05] bg-black/55 px-3.5 py-2 font-mono-tech text-xs sm:text-[13px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={selectedRank.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <span
                      className="font-bold"
                      style={{ color: selectedRank.chatPrefixColor }}
                    >
                      {selectedRank.badgeText}
                    </span>
                    <span
                      className="font-semibold"
                      style={{ color: selectedRank.chatNameColor }}
                    >
                      {siteConfig.creatorName}
                    </span>
                    <span className="text-slate-500">:</span>
                    <span className="text-[#F5F7FA]">
                      {selectedRank.chatMessage}
                    </span>
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ====================================================================
          SECTION 3.5: DISCORD COMMUNITY (BULLETPROOF <DiscordBannerVisual />)
      ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#090C16] p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="relative lg:col-span-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-3xl opacity-55 blur-2xl"
                  style={{
                    background:
                      "linear-gradient(125deg, rgba(0,210,255,0.25), rgba(139,92,246,0.22), rgba(232,59,245,0.25))",
                  }}
                />
                <SpotlightCard
                  accent="#E83BF5"
                  tilt
                  className="p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
                >
                  <DiscordBannerVisual />
                </SpotlightCard>
              </div>

              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#5865F2]/40 bg-[#5865F2]/15 px-3.5 py-1 font-mono-tech text-xs font-medium text-[#C7D2FE]">
                    <Users className="h-3.5 w-3.5" />
                    {discord?.live && discord.memberCount !== null ? (
                      <span>
                        <AnimatedCounter value={discord.memberCount} /> Members
                      </span>
                    ) : (
                      "Official Discord Server"
                    )}
                  </span>

                  {discord?.live && discord.onlineCount !== null && (
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-emerald-400">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      <AnimatedCounter value={discord.onlineCount} /> online
                      right now
                    </span>
                  )}
                </div>

                <h2 className="display-heading mt-4 text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                  Connect With the Krypton Discord
                </h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Team up for BedWars queues, join Lifesteal clans, enter weekly
                  rank giveaways, and get live alerts whenever{" "}
                  {siteConfig.creatorName} hosts a community event.
                </p>

                <StaggerContainer className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    { label: "Weekly VIP Giveaways", dot: "#00D2FF" },
                    { label: "Livestream Events", dot: "#E83BF5" },
                    { label: "24/7 Active Staff Support", dot: "#2BFF88" },
                    { label: "Squad & Party Finder", dot: "#8B5CF6" },
                  ].map((perk) => (
                    <StaggerItem key={perk.label}>
                      <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5 text-xs font-medium text-slate-200">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor: perk.dot,
                            boxShadow: `0 0 8px ${perk.dot}`,
                          }}
                        />
                        <span>{perk.label}</span>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>

                <div className="mt-7">
                  <MagneticButton>
                    <a
                      href={siteConfig.discordInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-xl bg-[#5865F2] px-6 py-3.5 font-display text-xs font-bold tracking-wide text-white shadow-[0_12px_32px_-8px_rgba(88,101,242,0.65)] transition hover:bg-[#6975F5]"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Join Krypton Discord</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                    </a>
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ====================================================================
          SECTION 3.6: FOUNDER SPOTLIGHT BENTO CARD (70K+ SUBS)
      ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pb-4 pt-8 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SpotlightCard accent="#00D2FF" tilt className="p-7 sm:p-9">
            <div className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <div className="relative flex h-28 w-24 shrink-0 items-center justify-center rounded-2xl border border-white/[0.1] bg-[#05070D]/90 p-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 rounded-full bg-[#00D2FF]/18 blur-xl"
                  />
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative z-10 will-change-transform"
                  >
                    <McAvatar
                      username={siteConfig.creatorName}
                      variant="body"
                      size={44}
                    />
                  </motion.div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-slate-400">
                      Creator & Founder
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-400/10 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-rose-300">
                      <AnimatedCounter
                        value={siteConfig.subscriberCountNumber}
                        compactK
                        suffix="+ YouTube Subscribers"
                      />
                    </span>
                  </div>

                  <h3 className="display-heading mt-2 text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                    {siteConfig.creatorName}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                    Built so our {siteConfig.subscriberCountFull} Minecraft and
                    Roblox community has a responsive, fair-play home across{" "}
                    {siteConfig.supportedVersions}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <a
                    href={siteConfig.youtubeChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-rose-400/50 hover:text-white"
                  >
                    <Youtube className="h-4 w-4 text-rose-400" />
                    <span>YouTube Channel</span>
                  </a>
                </MagneticButton>

                <MagneticButton>
                  <Link
                    href="/about"
                    className="group inline-flex items-center gap-2 rounded-xl border border-[#00D2FF]/45 bg-[#00D2FF]/12 px-5 py-3 text-xs font-semibold text-[#00D2FF] transition hover:bg-[#00D2FF]/20"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </ScrollReveal>
      </section>
    </PageTransition>
  );
}
