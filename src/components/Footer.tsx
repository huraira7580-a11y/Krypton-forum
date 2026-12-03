"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
  ShoppingBag,
  Youtube,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./BrandLogo";
import { useToast } from "./ToastProvider";
import { useLiveData } from "./LiveDataProvider";
import {
  MagneticButton,
  ScrollReveal,
  SpotlightCard,
} from "./motion/MotionPrimitives";

export function Footer() {
  const { copyServerIp, showToast } = useToast();
  const { server } = useLiveData();
  const [copiedIp, setCopiedIp] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const applyHref = siteConfig.staffApplicationExternalUrl || "/apply";
  const applyExternal = Boolean(siteConfig.staffApplicationExternalUrl);

  const liveModes = siteConfig.gameModes.filter((m) => m.kind === "live");
  const upcomingModes = siteConfig.gameModes.filter(
    (m) => m.kind === "upcoming"
  );
  const isOnline = server?.online ?? false;

  const handleCopyIp = () => {
    copyServerIp();
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 1800);
  };

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(siteConfig.contactEmail).catch(() => {});
    }
    setCopiedEmail(true);
    showToast("Support email copied", {
      description: siteConfig.contactEmail,
      kind: "info",
    });
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="mt-24">
      {/* ====================================================================
          PRE-FOOTER CINEMATIC CTA BAND
      ==================================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SpotlightCard
            accent="#00D2FF"
            lift={false}
            className="overflow-hidden border-white/[0.1] p-8 sm:p-12"
          >
            {/* Animated Aurora Edge Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D2FF]/60 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(0,210,255,0.16) 0%, rgba(139,92,246,0.12) 55%, transparent 75%)",
              }}
            />

            {/* Floating Transparent Logo Watermark */}
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, -8, 0], rotate: [0, 4, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -bottom-10 -right-8 hidden opacity-[0.12] md:block"
            >
              <BrandLogo size={230} floatingGlow={false} />
            </motion.div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="display-heading text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
                  Ready to Drop Into Krypton?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Join thousands of players in Discord and jump into Survival,
                  Lifesteal, BedWars, and SkyWars on {siteConfig.supportedVersions}.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={handleCopyIp}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#00D2FF]/45 bg-[#00D2FF]/12 px-5 py-3 font-mono-tech text-xs font-semibold text-[#00D2FF] transition hover:bg-[#00D2FF]/20"
                  >
                    {copiedIp ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-300">IP Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>{siteConfig.serverIp}</span>
                      </>
                    )}
                  </button>
                </MagneticButton>

                <MagneticButton>
                  <a
                    href={siteConfig.discordInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.05] px-5 py-3 font-display text-xs font-semibold text-[#F5F7FA] transition hover:border-[#5865F2]/60 hover:bg-[#5865F2]/20"
                  >
                    <MessageSquare className="h-4 w-4 text-[#8EA1FF]" />
                    <span>Join Discord</span>
                  </a>
                </MagneticButton>

                <MagneticButton sheen={false}>
                  <a
                    href={siteConfig.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="store-cta-button inline-flex items-center gap-2 rounded-xl px-5 py-3 font-display text-xs font-bold tracking-wide"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Visit Store</span>
                  </a>
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </ScrollReveal>
      </div>

      {/* ====================================================================
          UPGRADED 4-COLUMN ARCHITECTURAL FOOTER
      ==================================================================== */}
      <footer className="mt-14 border-t border-white/[0.08] bg-[#04060B]/92 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid grid-cols-2 gap-8 sm:gap-10 md:grid-cols-12">
            {/* Column 1: Brand & Live Pulse */}
            <div className="col-span-2 md:col-span-4">
              <Link href="/" className="group inline-flex items-center gap-3">
                <BrandLogo
                  size={38}
                  className="transition-transform duration-300 group-hover:scale-105"
                />
                <div className="leading-tight">
                  <p className="font-display text-lg font-bold text-[#F5F7FA]">
                    KRYPTON NETWORK
                  </p>
                  <p className="font-mono-tech text-[11px] text-slate-500">
                    {siteConfig.supportedVersions}
                  </p>
                </div>
              </Link>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
                Custom Survival, high-stakes Lifesteal, tactical BedWars, and
                rapid SkyWars — built with a fair-play community led by{" "}
                {siteConfig.creatorName}.
              </p>

              {/* Live Status + Quick Copy Pill */}
              <button
                type="button"
                onClick={handleCopyIp}
                className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono-tech text-xs text-slate-200 transition hover:border-[#00D2FF]/50 hover:text-white"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span>{siteConfig.serverIp}</span>
                <Copy className="h-3 w-3 text-[#00D2FF]" />
              </button>

              {/* 4 Circular Social Icon Buttons with Tooltips */}
              <div className="mt-5 flex items-center gap-2.5">
                {[
                  {
                    label: "YouTube Channel",
                    href: siteConfig.youtubeChannelUrl,
                    icon: Youtube,
                    hoverColor: "hover:border-rose-400/50 hover:text-rose-400",
                    external: true,
                  },
                  {
                    label: "Official Discord",
                    href: siteConfig.discordInviteUrl,
                    icon: MessageSquare,
                    hoverColor: "hover:border-[#8EA1FF]/50 hover:text-[#8EA1FF]",
                    external: true,
                  },
                  {
                    label: "Official Store",
                    href: siteConfig.storeUrl,
                    icon: ShoppingBag,
                    hoverColor: "hover:border-[#00D2FF]/50 hover:text-[#00D2FF]",
                    external: true,
                  },
                  {
                    label: siteConfig.contactEmail,
                    href: `mailto:${siteConfig.contactEmail}`,
                    icon: Mail,
                    hoverColor:
                      "hover:border-emerald-400/50 hover:text-emerald-400",
                    external: false,
                  },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <motion.a
                      key={s.label}
                      href={s.href}
                      target={s.external ? "_blank" : undefined}
                      rel={s.external ? "noopener noreferrer" : undefined}
                      whileHover={{ y: -3, scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      title={s.label}
                      aria-label={s.label}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.03] text-slate-400 transition-colors ${s.hoverColor}`}
                    >
                      <Icon className="h-4 w-4" />
                    </motion.a>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Navigation */}
            <div className="col-span-1 md:col-span-2">
              <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link href="/" className="transition hover:text-[#F5F7FA]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/forums"
                    className="transition hover:text-[#F5F7FA]"
                  >
                    Community Forums
                  </Link>
                </li>
                <li>
                  <Link
                    href="/status"
                    className="transition hover:text-[#F5F7FA]"
                  >
                    Live Server Status
                  </Link>
                </li>
                <li>
                  <Link
                    href="/support"
                    className="transition hover:text-[#F5F7FA]"
                  >
                    Support & Tickets
                  </Link>
                </li>
                <li>
                  {applyExternal ? (
                    <a
                      href={applyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#F5F7FA]"
                    >
                      Staff Applications <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href="/apply"
                      className="transition hover:text-[#F5F7FA]"
                    >
                      Staff Applications
                    </Link>
                  )}
                </li>
                <li>
                  <Link
                    href="/about"
                    className="transition hover:text-[#F5F7FA]"
                  >
                    About {siteConfig.creatorName}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Game Modes (4 Active + 4 Upcoming, ZERO PvP) */}
            <div className="col-span-1 md:col-span-3">
              <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Game Modes
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {liveModes.map((m) => (
                  <li key={m.id} className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: m.accent,
                        boxShadow: `0 0 8px ${m.accent}88`,
                      }}
                    />
                    <Link
                      href="/#modes"
                      className="transition hover:text-[#F5F7FA]"
                    >
                      {m.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Upcoming Realms
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {upcomingModes.map((m) => m.name).join(" • ")}
                </p>
              </div>
            </div>

            {/* Column 4: Support & Network Info */}
            <div className="col-span-2 md:col-span-3">
              <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Support & Network Info
              </h3>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2">
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="truncate font-mono-tech text-xs text-[#00D2FF] hover:underline"
                  >
                    {siteConfig.contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="shrink-0 rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                    title="Copy support email"
                    aria-label="Copy support email"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono-tech text-[11px] text-slate-300">
                    {siteConfig.shortVersions}
                  </span>
                  <Link
                    href="/apply"
                    className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono-tech text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-400/20"
                  >
                    Now Hiring — {siteConfig.staffRoles.length} Roles
                  </Link>
                </div>

                <div className="flex flex-col gap-1.5 pt-1 text-xs text-slate-400">
                  <a
                    href={siteConfig.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition hover:text-[#F5F7FA]"
                  >
                    Official Store (store.kryptonmc.fun){" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={siteConfig.discordInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition hover:text-[#F5F7FA]"
                  >
                    Discord Community (discord.gg/{siteConfig.discordInviteCode}){" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Legal + Back to Top Bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p>
                Not an official Minecraft product. Not approved by or associated
                with Mojang or Microsoft.
              </p>
              <p className="text-slate-400">
                © 2026 Krypton Network — Founded by{" "}
                <Link
                  href="/about"
                  className="font-medium text-[#F5F7FA] transition hover:text-[#00D2FF]"
                >
                  {siteConfig.creatorName}
                </Link>
              </p>
            </div>

            <motion.button
              type="button"
              onClick={scrollToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 font-mono-tech text-[11px] font-medium text-slate-300 transition hover:border-[#00D2FF]/50 hover:text-white"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-[#00D2FF]" />
            </motion.button>
          </div>
        </div>
      </footer>
    </div>
  );
}
