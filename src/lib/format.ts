import type { ForumCategory, RankId } from "@/types/krypton";

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const sec = Math.max(1, Math.floor(diffMs / 1000));
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const RANK_STYLES: Record<
  RankId,
  { label: string; color: string; bg: string; border: string }
> = {
  Owner: {
    label: "OWNER",
    color: "#FB7185",
    bg: "rgba(251, 113, 133, 0.12)",
    border: "rgba(251, 113, 133, 0.35)",
  },
  Developer: {
    label: "DEV",
    color: "#22D3EE",
    bg: "rgba(34, 211, 238, 0.12)",
    border: "rgba(34, 211, 238, 0.35)",
  },
  Moderator: {
    label: "MOD",
    color: "#22C55E",
    bg: "rgba(34, 197, 94, 0.12)",
    border: "rgba(34, 197, 94, 0.35)",
  },
  Support: {
    label: "SUPPORT",
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.35)",
  },
  Helper: {
    label: "HELPER",
    color: "#38BDF8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.35)",
  },
  Designer: {
    label: "DESIGNER",
    color: "#EC4899",
    bg: "rgba(236, 72, 153, 0.12)",
    border: "rgba(236, 72, 153, 0.35)",
  },
  Builder: {
    label: "BUILDER",
    color: "#FBBF24",
    bg: "rgba(251, 191, 36, 0.12)",
    border: "rgba(251, 191, 36, 0.35)",
  },
  Media: {
    label: "MEDIA",
    color: "#E83BF5",
    bg: "rgba(232, 59, 245, 0.12)",
    border: "rgba(232, 59, 245, 0.35)",
  },
  KRYPTON: {
    label: "KRYPTON",
    color: "#00D2FF",
    bg: "rgba(0, 210, 255, 0.14)",
    border: "rgba(232, 59, 245, 0.42)",
  },
  GOD: {
    label: "GOD",
    color: "#F87171",
    bg: "rgba(220, 38, 38, 0.16)",
    border: "rgba(249, 115, 22, 0.45)",
  },
  SUPREME: {
    label: "SUPREME",
    color: "#FDE047",
    bg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(251, 191, 36, 0.4)",
  },
  MVP: {
    label: "MVP",
    color: "#38BDF8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.38)",
  },
  VIP: {
    label: "VIP",
    color: "#34D399",
    bg: "rgba(52, 211, 153, 0.12)",
    border: "rgba(52, 211, 153, 0.35)",
  },
  Member: {
    label: "MEMBER",
    color: "#94A3B8",
    bg: "rgba(148, 163, 184, 0.08)",
    border: "rgba(148, 163, 184, 0.2)",
  },
  Player: {
    label: "MEMBER",
    color: "#94A3B8",
    bg: "rgba(148, 163, 184, 0.08)",
    border: "rgba(148, 163, 184, 0.2)",
  },
};

export const FORUM_CATEGORIES: {
  name: ForumCategory;
  accent: string;
}[] = [
  { name: "Announcements", accent: "#00D2FF" },
  { name: "Survival", accent: "#2BFF88" },
  { name: "Lifesteal", accent: "#B91C1C" },
  { name: "BedWars", accent: "#FB923C" },
  { name: "SkyWars", accent: "#FFD43B" },
  { name: "Upcoming Modes & Ideas", accent: "#E83BF5" },
  { name: "Player & Bug Reports", accent: "#FB7185" },
  { name: "Off-Topic", accent: "#94A3B8" },
];

export function getCategoryAccent(category: ForumCategory): string {
  return FORUM_CATEGORIES.find((c) => c.name === category)?.accent ?? "#00D2FF";
}
