"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  MessageSquare,
  Settings,
  Shield,
  ThumbsUp,
} from "lucide-react";
import type { PublicProfileData, RankId, UserNetworkRole } from "@/types/krypton";
import { McAvatar } from "@/components/McAvatar";
import { RankBadge } from "@/components/RankBadge";
import { useAuth } from "@/context/AuthContext";
import { formatShortDate, getCategoryAccent } from "@/lib/format";
import {
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

function roleToRankId(role: UserNetworkRole): RankId {
  if (role === "Owner") return "Owner";
  if (role === "Staff" || role === "Admin") return "Moderator";
  if (role === "VIP") return "KRYPTON";
  return "Member";
}

export function PublicProfileView({ profile }: { profile: PublicProfileData }) {
  const { user: currentUser } = useAuth();
  const effectiveIgn = profile.minecraftIgn || profile.displayName;
  const accent = profile.bannerColor || "#00D2FF";

  const isOwnProfile = Boolean(
    currentUser &&
      currentUser.username.toLowerCase() === profile.username.toLowerCase()
  );
  const isStaff = Boolean(
    currentUser &&
      (currentUser.role === "Owner" ||
        currentUser.role === "Staff" ||
        currentUser.role === "Admin")
  );

  return (
    <PageTransition className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5">
        <Link
          href="/forums"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-[#F5F7FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Community Forums</span>
        </Link>
      </div>

      {/* Header Banner + Cleanly Padded Identity & Stats Row (Zero Clipping) */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#090C16] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <div
          className="relative h-28 w-full overflow-hidden sm:h-32"
          style={{
            background: `radial-gradient(ellipse at 25% 20%, ${accent}48 0%, rgba(139,92,246,0.22) 50%, #060912 100%)`,
          }}
        >
          <div className="dot-matrix-overlay absolute inset-0 opacity-70" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${accent}88, transparent)`,
            }}
          />
        </div>

        <div className="relative z-10 px-5 pb-6 pt-4 sm:px-8 sm:pb-7 sm:pt-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start">
              {/* Only the avatar overlaps slightly upward into the banner */}
              <div className="relative z-20 -mt-14 shrink-0 rounded-2xl border-4 border-[#090C16] bg-[#05070D] p-0.5 shadow-2xl sm:-mt-16">
                <McAvatar
                  username={effectiveIgn}
                  customAvatarUrl={profile.avatarUrl}
                  size={86}
                  className="rounded-xl"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="display-heading text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                    {profile.displayName}
                  </h1>
                  <RankBadge rank={roleToRankId(profile.role)} size="md" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-xs text-slate-400">
                  <span style={{ color: accent }}>@{profile.username}</span>
                  {profile.minecraftIgn && (
                    <span>• IGN: {profile.minecraftIgn}</span>
                  )}
                  {profile.discordUsername && (
                    <span>• Discord: {profile.discordUsername}</span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Joined {formatShortDate(profile.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Cleanly Padded Stat Pills — completely clear of banner edge */}
            <div className="grid shrink-0 grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#05070D] px-3.5 py-2.5 text-center">
                <p className="font-display text-lg font-bold leading-none text-[#00D2FF]">
                  {profile.stats.threadsCount}
                </p>
                <p className="mt-1 font-mono-tech text-[10px] text-slate-500">
                  Threads
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#05070D] px-3.5 py-2.5 text-center">
                <p className="font-display text-lg font-bold leading-none text-[#8B5CF6]">
                  {profile.stats.repliesCount}
                </p>
                <p className="mt-1 font-mono-tech text-[10px] text-slate-500">
                  Replies
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#05070D] px-3.5 py-2.5 text-center">
                <p className="font-display text-lg font-bold leading-none text-emerald-400">
                  {profile.stats.upvotesReceived}
                </p>
                <p className="mt-1 font-mono-tech text-[10px] text-slate-500">
                  Upvotes
                </p>
              </div>
            </div>
          </div>

          {/* Own Profile Action Bar */}
          {isOwnProfile && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-white/[0.07] pt-4">
              <Link
                href="/profile?tab=edit"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-4 py-2 text-xs font-semibold text-[#00D2FF] transition hover:bg-[#00D2FF]/20"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Profile & Avatar</span>
              </Link>

              <Link
                href="/profile?tab=security"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:text-white"
              >
                <Settings className="h-3.5 w-3.5 text-slate-400" />
                <span>Account Settings</span>
              </Link>

              {isStaff && (
                <Link
                  href="/staff"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E83BF5]/45 bg-gradient-to-r from-[#00D2FF]/15 to-[#E83BF5]/20 px-4 py-2 text-xs font-bold text-[#F5F7FA] transition hover:border-[#00D2FF]/60"
                >
                  <Shield className="h-3.5 w-3.5 text-[#E83BF5]" />
                  <span>Staff Command Center</span>
                </Link>
              )}
            </div>
          )}

          {profile.bio && (
            <p className="mt-4 max-w-2xl border-t border-white/[0.07] pt-4 text-sm leading-relaxed text-slate-300">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      {/* Lower Grid: 3D Skin + Recent Forum Discussions */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SpotlightCard
            accent={accent}
            className="flex flex-col items-center p-6 text-center"
          >
            <p className="font-mono-tech text-[10.5px] uppercase tracking-widest text-slate-400">
              Minecraft Character
            </p>
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{
                duration: 4.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="mt-5 will-change-transform"
            >
              <McAvatar username={effectiveIgn} variant="body" size={84} />
            </motion.div>
            <div
              aria-hidden="true"
              className="mt-2 h-3.5 w-24 rounded-full border border-[#00D2FF]/45 bg-[#00D2FF]/15 blur-[1px]"
            />
            <p className="mt-4 font-mono-tech text-xs font-semibold text-[#F5F7FA]">
              {effectiveIgn}
            </p>
          </SpotlightCard>
        </div>

        <div className="lg:col-span-8">
          <SpotlightCard accent="#00D2FF" lift={false} className="p-6">
            <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
              Recent Forum Discussions
            </h2>

            {profile.recentThreads.length === 0 ? (
              <p className="mt-6 py-6 text-center text-sm text-slate-500">
                {profile.displayName} hasn&apos;t started any public forum
                threads yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {profile.recentThreads.map((t) => {
                  const catColor = getCategoryAccent(t.category);
                  return (
                    <Link
                      key={t.id}
                      href={`/forums/${t.id}`}
                      className="block rounded-xl border border-white/[0.08] bg-[#05070D]/80 p-4 transition hover:border-[#00D2FF]/45"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className="font-mono-tech text-[11px] font-semibold"
                          style={{ color: catColor }}
                        >
                          {t.category}
                        </span>
                        <span className="font-mono-tech text-[11px] text-slate-500">
                          {formatShortDate(t.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-[#F5F7FA]">
                        {t.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-4 font-mono-tech text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <ThumbsUp className="h-3 w-3 text-[#00D2FF]" />
                          {t.upvotes} upvotes
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {t.repliesCount} replies
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </SpotlightCard>
        </div>
      </div>
    </PageTransition>
  );
}
