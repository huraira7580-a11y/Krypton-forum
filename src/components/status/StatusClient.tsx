"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  Monitor,
  RefreshCw,
  Server,
  Users,
  Wifi,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/BrandLogo";
import { useLiveData, type LatencyPoint } from "@/components/LiveDataProvider";
import { useToast } from "@/components/ToastProvider";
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

// Exact 5 Active Nodes (NO PvP!): Main Lobby, Survival SMP, Lifesteal SMP, BedWars, SkyWars
const CORE_REALMS = [
  {
    id: "lobby",
    name: "Main Lobby",
    detail: "Velocity Proxy & Matchmaking Hub",
    hoverSpec: "Instant Queue Routing • Cosmetics & Parkour",
    accent: "#00D2FF",
  },
  {
    id: "survival",
    name: "Survival SMP",
    detail: "Custom Economy & Land Claims",
    hoverSpec: "Player Shops • Auctions • Jobs & Quests",
    accent: "#2BFF88",
  },
  {
    id: "lifesteal",
    name: "Lifesteal SMP",
    detail: "Heart-Stealing Combat & Clans",
    hoverSpec: "Revive Beacons • Clan Wars • KOTH Raids",
    accent: "#B91C1C",
  },
  {
    id: "bedwars",
    name: "BedWars",
    detail: "1v1 / 2v2 / 3v3 / 4v4 Arenas",
    hoverSpec: "Clean Flag HUD • Balanced Shop • Sharp Knockback",
    accent: "#FB923C",
  },
  {
    id: "skywars",
    name: "SkyWars",
    detail: "Rapid Sky-Island Combat",
    hoverSpec: "Solo & Doubles • Tiered Mid Chests • Fast Rematch",
    accent: "#FFD43B",
  },
];

function InteractiveLatencySparkline({ points }: { points: LatencyPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="flex h-14 items-center font-mono-tech text-xs text-slate-500">
        Collecting probe samples...
      </div>
    );
  }

  const values = points.map((p) => p.ms);
  const max = Math.max(...values, 100);
  const min = Math.min(...values, 0);
  const span = Math.max(1, max - min);
  const width = 220;
  const height = 46;

  const coords = points.map((p, i) => {
    const x =
      points.length === 1 ? width / 2 : (i / (points.length - 1)) * width;
    const y = height - 7 - ((p.ms - min) / span) * (height - 14);
    return { x, y, ...p };
  });

  const dPath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const hovered = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="relative pt-1">
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            className="pointer-events-none absolute -top-7 right-0 z-20 rounded-md border border-[#00D2FF]/40 bg-[#05070D] px-2 py-0.5 font-mono-tech text-[10px] text-[#F5F7FA] shadow-lg"
          >
            {hovered.ms} ms • {hovered.time}
          </motion.div>
        )}
      </AnimatePresence>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-12 w-full overflow-visible"
        aria-label="API response latency sparkline"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D2FF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00D2FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {coords.length > 1 && (
          <>
            <path
              d={`${dPath} L ${width} ${height} L 0 ${height} Z`}
              fill="url(#sparkGradient)"
            />
            <motion.path
              d={dPath}
              fill="none"
              stroke="#00D2FF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: AAA_EASE }}
            />
          </>
        )}

        {coords.map((c, idx) => (
          <g key={idx}>
            <circle
              cx={c.x}
              cy={c.y}
              r={hoveredIdx === idx ? 4.5 : idx === coords.length - 1 ? 3.5 : 2.2}
              fill={hoveredIdx === idx ? "#FFFFFF" : "#00D2FF"}
              className="transition-all"
            />
            {/* Larger invisible hit target for easy hover */}
            <circle
              cx={c.x}
              cy={c.y}
              r={10}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function StatusClient() {
  const {
    server,
    discord,
    serverLoading,
    refreshing,
    secondsRemaining,
    latencyHistory,
    refreshServer,
  } = useLiveData();
  const { copyServerIp } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyServerIp();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const isOnline = server?.online ?? false;
  const onlinePlayers = server?.players.online ?? 0;
  const maxPlayers = server?.players.max ?? 0;
  const fillPercent =
    isOnline && maxPlayers > 0
      ? Math.min(
          100,
          Math.max(onlinePlayers > 0 ? 3 : 0, (onlinePlayers / maxPlayers) * 100)
        )
      : 0;

  const upcomingModes = siteConfig.gameModes.filter(
    (m) => m.kind === "upcoming"
  );

  // Smooth SVG Circular Countdown Ring (30s cycle)
  const ringRadius = 11;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - secondsRemaining / 30);

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Animated SVG Countdown Ring */}
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-7 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              Mission Control Telemetry
            </p>
            <h1 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
              Live Server Status
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Real-time probe against{" "}
              <span className="font-mono-tech text-slate-200">
                {siteConfig.serverIp}
              </span>{" "}
              — strictly reflecting live gateway reachability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#090C16] px-3.5 py-2">
              <svg width="26" height="26" className="-rotate-90">
                <circle
                  cx="13"
                  cy="13"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="2.5"
                  fill="none"
                />
                <motion.circle
                  cx="13"
                  cy="13"
                  r={ringRadius}
                  stroke="#00D2FF"
                  strokeWidth="2.5"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.4, ease: "linear" }}
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-mono-tech text-xs text-slate-400">
                Next check in{" "}
                <span className="font-semibold text-[#F5F7FA]">
                  {secondsRemaining}s
                </span>
              </span>
            </div>

            <MagneticButton>
              <button
                type="button"
                onClick={refreshServer}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00D2FF]/50 hover:bg-white/[0.08] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#00D2FF] ${
                    refreshing ? "animate-spin" : ""
                  }`}
                />
                <span>{refreshing ? "Checking..." : "Check Now"}</span>
              </button>
            </MagneticButton>
          </div>
        </div>
      </ScrollReveal>

      {/* Hero Live Status Card with Concentric Radar Sonar Rings & Realistic Server-List Row */}
      <ScrollReveal delay={0.05} className="mt-8">
        {serverLoading ? (
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#090C16] p-7">
            <div className="skeleton-bar h-8 w-64 rounded-lg" />
            <div className="skeleton-bar h-20 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="skeleton-bar h-24 rounded-xl" />
              <div className="skeleton-bar h-24 rounded-xl" />
              <div className="skeleton-bar h-24 rounded-xl" />
              <div className="skeleton-bar h-24 rounded-xl" />
            </div>
          </div>
        ) : (
          <SpotlightCard
            accent={isOnline ? "#10B981" : "#F59E0B"}
            lift={false}
            className="overflow-hidden"
          >
            {/* Honest State Top Bar with Concentric Sonar Pulse Rings */}
            <div
              className={`flex flex-col justify-between gap-4 border-b px-6 py-5 sm:flex-row sm:items-center ${
                isOnline
                  ? "border-emerald-400/20 bg-emerald-500/[0.06]"
                  : "border-amber-400/20 bg-amber-500/[0.06]"
              }`}
            >
              <div className="flex items-start gap-4 sm:items-center">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                  {/* Concentric Radar Sonar Rings */}
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [0.85, 1.85], opacity: [0.55, 0] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-full border ${
                      isOnline ? "border-emerald-400" : "border-amber-400"
                    }`}
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [0.85, 1.5], opacity: [0.4, 0] }}
                    transition={{
                      duration: 2.2,
                      delay: 0.7,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-full border ${
                      isOnline ? "border-emerald-400" : "border-amber-400"
                    }`}
                  />

                  <div
                    className={`relative flex h-11 w-11 items-center justify-center rounded-xl border ${
                      isOnline
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-400"
                        : "border-amber-400/40 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {isOnline ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5" />
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[#F5F7FA] sm:text-xl">
                    {isOnline
                      ? "Krypton Network is Online"
                      : "Server Currently Restarting or in Maintenance"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {isOnline
                      ? `${onlinePlayers.toLocaleString()} of ${maxPlayers.toLocaleString()} slots active on ${siteConfig.serverIp}.`
                      : `Live probe to ${siteConfig.serverIp} returned standby/offline. Check our Discord for real-time maintenance updates.`}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-mono-tech text-xs text-slate-400">
                Checked{" "}
                {server?.checkedAt
                  ? new Date(server.checkedAt).toLocaleTimeString()
                  : "now"}
              </span>
            </div>

            <div className="p-6 sm:p-7">
              {/* Realistic Interactive Minecraft Multiplayer Server-List Row */}
              <div>
                <p className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                  Minecraft Multiplayer List Preview
                </p>

                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="group/motd flex flex-col gap-4 rounded-xl border border-white/[0.1] bg-[#0B0E14] p-4 shadow-inner transition-colors hover:border-[#00D2FF]/35 hover:bg-[#0D1119] sm:flex-row sm:items-center"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#05070D]">
                    {server?.icon ? (
                      <img
                        src={server.icon}
                        alt="Krypton Network Server Icon"
                        className="mc-pixelated h-full w-full object-contain"
                      />
                    ) : (
                      <BrandLogo size={46} floatingGlow={false} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 font-mono-tech">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#F5F7FA]">
                          Krypton Network
                        </span>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-xs text-slate-300 transition hover:border-[#00D2FF]/50 hover:text-[#00D2FF]"
                          title="Copy Server IP"
                        >
                          <span>{siteConfig.serverIp}</span>
                          {copied ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">
                          {isOnline
                            ? `${onlinePlayers}/${maxPlayers}`
                            : "Standby"}
                        </span>

                        {/* Animated Signal-Bar Shimmer */}
                        <div
                          className="flex items-end gap-[2.5px]"
                          title={
                            isOnline && server?.latencyMs
                              ? `${server.latencyMs} ms probe latency`
                              : "Gateway standby"
                          }
                        >
                          {[6, 9, 12, 15, 18].map((h, i) => (
                            <motion.span
                              key={h}
                              style={{ height: h }}
                              animate={
                                isOnline
                                  ? { opacity: [0.7, 1, 0.7] }
                                  : { opacity: [0.35, 0.65, 0.35] }
                              }
                              transition={{
                                duration: 1.8,
                                delay: i * 0.12,
                                repeat: Infinity,
                              }}
                              className={`w-[3px] rounded-[1px] ${
                                isOnline ? "bg-emerald-400" : "bg-amber-400/65"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 space-y-0.5 text-xs leading-relaxed">
                      {isOnline && server?.motd.clean.length ? (
                        server.motd.clean.map((line, i) => (
                          <p key={i} className="truncate text-slate-200">
                            {line}
                          </p>
                        ))
                      ) : (
                        <>
                          <p className="text-amber-300/90">
                            Krypton Network — Scheduled Maintenance / Node Restart
                          </p>
                          <p className="text-slate-500">
                            Survival • Lifesteal • BedWars • SkyWars (
                            {siteConfig.shortVersions})
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>

              {isOnline && maxPlayers > 0 && (
                <div className="mt-5">
                  <div className="flex items-center justify-between font-mono-tech text-xs text-slate-400">
                    <span>Active Capacity</span>
                    <span className="text-[#F5F7FA]">
                      {onlinePlayers.toLocaleString()} /{" "}
                      {maxPlayers.toLocaleString()} players
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${fillPercent}%` }}
                      transition={{ duration: 0.75, ease: AAA_EASE }}
                      className="liquid-shimmer relative h-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-400 to-[#00D2FF]"
                    />
                  </div>
                </div>
              )}
            </div>
          </SpotlightCard>
        )}
      </ScrollReveal>

      {/* Animated Telemetry Metrics Strip (2x2 on mobile, 4-col on lg+) */}
      <StaggerContainer className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StaggerItem>
          <SpotlightCard accent="#00D2FF" className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-400 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5 text-[#00D2FF]" />
                <span>Probe</span>
              </span>
              <span className="font-mono-tech font-semibold text-[#F5F7FA]">
                {server?.latencyMs !== null && server?.latencyMs !== undefined ? (
                  <>
                    <AnimatedCounter value={server.latencyMs} /> ms
                  </>
                ) : (
                  "—"
                )}
              </span>
            </div>
            <div className="mt-2">
              <InteractiveLatencySparkline points={latencyHistory} />
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard accent="#8B5CF6" className="p-4 sm:p-5">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
              <Monitor className="h-3.5 w-3.5 text-violet-400" />
              Server Version
            </p>
            <p className="mt-3 font-mono-tech text-sm font-semibold text-[#F5F7FA] sm:text-base">
              {server?.online && server.version
                ? server.version
                : siteConfig.shortVersions}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
              {siteConfig.supportedVersions}
            </p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard
            accent={isOnline ? "#10B981" : "#F59E0B"}
            className="p-4 sm:p-5"
          >
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 sm:text-xs">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              Network Proxy
            </p>
            <p
              className={`mt-3 font-display text-base font-bold sm:text-lg ${
                isOnline ? "text-emerald-400" : "text-amber-300"
              }`}
            >
              {isOnline ? "Operational" : "Standby"}
            </p>
            <p className="mt-1 truncate font-mono-tech text-[11px] text-slate-500 sm:text-xs">
              {siteConfig.serverIp}
            </p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard accent="#5865F2" className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Discord
              </span>
              <a
                href={siteConfig.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 transition hover:text-[#F5F7FA]"
                aria-label="Open Discord"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            {discord?.live && discord.memberCount !== null ? (
              <>
                <p className="mt-3 font-display text-base font-bold text-[#F5F7FA] sm:text-lg">
                  <AnimatedCounter value={discord.memberCount} /> Members
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-emerald-400 sm:text-xs">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  {discord.onlineCount !== null ? (
                    <AnimatedCounter value={discord.onlineCount} />
                  ) : (
                    "0"
                  )}{" "}
                  online
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                Discord invite active
              </p>
            )}
          </SpotlightCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Active Network Realms Grid (Exact 5 Nodes: Main Lobby, Survival, Lifesteal, BedWars, SkyWars) */}
      <section className="mt-14">
        <ScrollReveal>
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="display-heading text-2xl font-bold text-[#F5F7FA]">
                Active Network Realms
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Inspect specifications across all five live proxy nodes —
                strictly reflecting gateway availability.
              </p>
            </div>
            <span className="font-mono-tech text-xs text-slate-500">
              {isOnline
                ? "5 of 5 nodes reachable"
                : "Proxy currently in maintenance"}
            </span>
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CORE_REALMS.map((realm) => (
            <StaggerItem key={realm.id}>
              <SpotlightCard
                accent={realm.accent}
                tilt
                className="p-5"
              >
                {/* Colored Top Border Beam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-300 group-hover/spot:opacity-100"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${realm.accent}, transparent)`,
                  }}
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover/spot:scale-105"
                      style={{
                        borderColor: `${realm.accent}50`,
                        backgroundColor: `${realm.accent}16`,
                        boxShadow: `0 0 18px ${realm.accent}24`,
                      }}
                    >
                      <Server
                        className="h-4 w-4"
                        style={{ color: realm.accent }}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#F5F7FA]">
                        {realm.name}
                      </h3>
                      <p className="text-xs text-slate-400">{realm.detail}</p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase ${
                      isOnline
                        ? "border border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                        : "border border-amber-400/30 bg-amber-400/10 text-amber-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 animate-pulse rounded-full ${
                        isOnline ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                    />
                    {isOnline ? "Online" : "Maintenance"}
                  </span>
                </div>

                {/* Always-visible specs on mobile, enhanced on desktop hover */}
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono-tech text-[11px] text-slate-300 transition-colors lg:text-slate-500 lg:group-hover/spot:text-slate-300">
                  <span>{realm.hoverSpec}</span>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Upcoming Realms Development Tracker (Liquid-Shimmer Progress Bars) */}
      <section className="mt-14">
        <ScrollReveal>
          <div className="mb-5">
            <h2 className="display-heading text-2xl font-bold text-[#F5F7FA]">
              Upcoming Realms Development Tracker
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Transparent milestone progress across our next five realms (
              {upcomingModes.map((m) => m.name).join(", ")}).
            </p>
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {upcomingModes.map((mode) => (
            <StaggerItem key={mode.id}>
              <SpotlightCard accent={mode.accent} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Lock
                        className="h-3.5 w-3.5"
                        style={{ color: mode.accent }}
                      />
                      <h3 className="font-display text-base font-bold text-[#F5F7FA]">
                        {mode.name}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {mode.tagline}
                    </p>
                  </div>

                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold"
                    style={{
                      color: mode.accent,
                      backgroundColor: `${mode.accent}16`,
                      border: `1px solid ${mode.accent}45`,
                    }}
                  >
                    {mode.devStage}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between font-mono-tech text-[11px] text-slate-500">
                    <span>Milestone Completion</span>
                    <span style={{ color: mode.accent }}>
                      {mode.devProgress}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${mode.devProgress ?? 0}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.95, ease: AAA_EASE }}
                      className="liquid-shimmer relative h-full overflow-hidden rounded-full"
                      style={{ backgroundColor: mode.accent }}
                    />
                  </div>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Interactive 3-Step Java Join Guide with Animated Connecting Arrows */}
      <ScrollReveal className="mt-14">
        <SpotlightCard accent="#00D2FF" lift={false} className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="display-heading text-2xl font-bold text-[#F5F7FA]">
                How to Join on Java Edition
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Connect in under 15 seconds using {siteConfig.supportedVersions}.
              </p>
            </div>

            <MagneticButton>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-mono-tech text-xs font-bold text-[#05070D] transition hover:bg-white"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Copied {siteConfig.serverIp}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy {siteConfig.serverIp}</span>
                  </>
                )}
              </button>
            </MagneticButton>
          </div>

          <StaggerContainer className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Monitor,
                title: `Launch ${siteConfig.supportedVersions}`,
                body: "Open Minecraft Java Edition on any version from 1.8.9 up to the newest 1.21+ release (Vanilla, Lunar, Feather, or Badlion).",
              },
              {
                step: "02",
                icon: Globe,
                title: `Add Server: ${siteConfig.serverIp}`,
                body: "Go to Multiplayer → Add Server, name it Krypton Network, and paste the address.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Connect & Play",
                body: "Join the Main Lobby, open your game selector compass, and pick Survival, Lifesteal, BedWars, or SkyWars.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.step} className="relative">
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="h-full rounded-xl border border-white/[0.08] bg-[#05070D]/70 p-5 transition-colors hover:border-[#00D2FF]/35"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold text-[#00D2FF]">
                        <span>STEP {item.step}</span>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {idx < 2 && (
                        <>
                          <motion.span
                            animate={{ x: [0, 4, 0] }}
                            transition={{
                              duration: 1.6,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="hidden text-slate-500 md:inline-flex"
                          >
                            <ArrowRight className="h-3.5 w-3.5 text-[#00D2FF]/70" />
                          </motion.span>
                          <motion.span
                            animate={{ y: [0, 3, 0] }}
                            transition={{
                              duration: 1.6,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="inline-flex text-slate-500 md:hidden"
                          >
                            <ArrowDown className="h-3.5 w-3.5 text-[#00D2FF]/70" />
                          </motion.span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-base font-semibold text-[#F5F7FA]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {item.body}
                    </p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </SpotlightCard>
      </ScrollReveal>
    </PageTransition>
  );
}
