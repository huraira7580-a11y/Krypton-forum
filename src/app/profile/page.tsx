"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  KeyRound,
  LifeBuoy,
  LogIn,
  LogOut,
  MessageSquare,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
  Upload,
  User,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { McAvatar } from "@/components/McAvatar";
import { RankBadge } from "@/components/RankBadge";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { formatShortDate, getCategoryAccent, timeAgo } from "@/lib/format";
import {
  validateDiscordUsername,
  validateMinecraftIgn,
} from "@/lib/validation";
import type {
  ForumThread,
  RankId,
  SafeUser,
  StaffApplication,
  SupportTicket,
  UserNetworkRole,
} from "@/types/krypton";
import {
  AAA_EASE,
  MagneticButton,
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

type ProfileTab = "overview" | "edit" | "activity" | "security";

interface ActivityData {
  stats: {
    threadsCount: number;
    repliesCount: number;
    upvotesReceived: number;
    ticketsCount: number;
    applicationsCount: number;
  };
  threads: ForumThread[];
  tickets: SupportTicket[];
  applications: StaffApplication[];
}

const BANNER_SWATCHES = [
  { hex: "#00D2FF", label: "Krypton Cyan" },
  { hex: "#E83BF5", label: "Electric Magenta" },
  { hex: "#8B5CF6", label: "Cosmic Violet" },
  { hex: "#2BFF88", label: "Survival Emerald" },
  { hex: "#F59E0B", label: "Supreme Gold" },
  { hex: "#DC2626", label: "Lifesteal Crimson" },
];

function roleToRankId(role: UserNetworkRole): RankId {
  if (role === "Owner") return "Owner";
  if (role === "Staff" || role === "Admin") return "Moderator";
  if (role === "VIP") return "KRYPTON";
  return "Member";
}

function ProfileDashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, setUser, logout } = useAuth();
  const { showToast, copyServerIp } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const tabQuery = searchParams.get("tab");
  const initialTab: ProfileTab =
    tabQuery === "edit" || tabQuery === "activity" || tabQuery === "security"
      ? tabQuery
      : "overview";

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [loadingActivity, setLoadingActivity] = useState(false);

  // Edit Profile state
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [minecraftIgn, setMinecraftIgn] = useState("");
  const [discordUsername, setDiscordUsername] = useState("");
  const [bio, setBio] = useState("");
  const [bannerColor, setBannerColor] = useState("#00D2FF");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Avatar upload state
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Password update state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [copiedIgn, setCopiedIgn] = useState(false);

  useEffect(() => {
    if (
      tabQuery === "overview" ||
      tabQuery === "edit" ||
      tabQuery === "activity" ||
      tabQuery === "security"
    ) {
      setActiveTab(tabQuery);
    }
  }, [tabQuery]);

  // Sync form fields from user
  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setUsername(user.username);
    setMinecraftIgn(user.minecraftIgn || "");
    setDiscordUsername(user.discordUsername || "");
    setBio(user.bio || "");
    setBannerColor(user.bannerColor || "#00D2FF");
  }, [user]);

  const fetchActivity = useCallback(async () => {
    if (!user) return;
    setLoadingActivity(true);
    try {
      const res = await fetch("/api/auth/me?activity=1", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          user: SafeUser | null;
          activity?: ActivityData;
        };
        if (data.activity) setActivity(data.activity);
      }
    } catch {
      // Ignore transient error
    } finally {
      setLoadingActivity(false);
    }
  }, [user]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast("File too large", {
        description: "Profile picture must be 2 MB or smaller.",
        kind: "error",
      });
      return;
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        user?: SafeUser;
        avatarUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.user) {
        throw new Error(data.error || "Could not upload image");
      }

      setUser(data.user);
      showToast("Custom profile picture updated!", {
        description: "Synced across Navbar, Forums, and Support.",
        kind: "success",
      });
    } catch (err) {
      showToast("Upload failed", {
        description: err instanceof Error ? err.message : "Try another image.",
        kind: "error",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResetToMcHead = async () => {
    setUploadingAvatar(true);
    try {
      const res = await fetch("/api/profile/avatar", { method: "DELETE" });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || "Could not reset avatar");
      }
      setUser(data.user);
      showToast("Reverted to Minecraft Skin Head", { kind: "info" });
    } catch (err) {
      showToast("Reset failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    if (minecraftIgn.trim()) {
      const check = validateMinecraftIgn(minecraftIgn);
      if (!check.valid) {
        setProfileError(check.error || "Invalid Minecraft IGN.");
        return;
      }
    }
    if (discordUsername.trim()) {
      const check = validateDiscordUsername(discordUsername);
      if (!check.valid) {
        setProfileError(check.error || "Invalid Discord username.");
        return;
      }
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          username: username.trim().toLowerCase(),
          minecraftIgn: minecraftIgn.trim(),
          discordUsername: discordUsername.trim().toLowerCase(),
          bio: bio.trim(),
          bannerColor,
        }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setProfileError(data.error || "Could not save profile.");
        return;
      }

      setUser(data.user);
      showToast("Profile saved", {
        description: "Your Krypton Network identity has been updated.",
        kind: "success",
      });
      fetchActivity();
    } catch {
      setProfileError("Failed to save profile changes.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentPassword || undefined,
          newPassword,
        }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setPasswordError(data.error || "Could not update password.");
        return;
      }

      setUser(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      showToast("Password updated", {
        description: "Your account security credentials are saved.",
        kind: "success",
      });
    } catch {
      setPasswordError("Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    showToast("Signed out", { kind: "info" });
    router.push("/");
    router.refresh();
  };

  const handleCopyIgn = () => {
    if (!user) return;
    const text = user.minecraftIgn || user.displayName;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedIgn(true);
    showToast("Minecraft IGN copied", { description: text, kind: "info" });
    setTimeout(() => setCopiedIgn(false), 1800);
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="skeleton-bar h-56 w-full rounded-3xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="skeleton-bar h-64 rounded-2xl" />
          <div className="skeleton-bar h-64 rounded-2xl lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <PageTransition className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <SpotlightCard accent="#00D2FF" lift={false} className="w-full p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00D2FF]/35 bg-[#00D2FF]/12 text-[#00D2FF]">
            <User className="h-6 w-6" />
          </div>
          <h1 className="display-heading mt-4 text-2xl font-bold text-[#F5F7FA]">
            Sign In to View Your Profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Access your custom avatar uploader, linked Minecraft skin, forum
            discussions, support tickets, and staff applications.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/login"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 font-display text-xs font-bold text-[#F5F7FA]"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </SpotlightCard>
      </PageTransition>
    );
  }

  const effectiveIgn = user.minecraftIgn || user.displayName;
  const isStaff =
    user.role === "Owner" || user.role === "Staff" || user.role === "Admin";
  const stats = activity?.stats ?? {
    threadsCount: 0,
    repliesCount: 0,
    upvotesReceived: 0,
    ticketsCount: 0,
    applicationsCount: 0,
  };

  return (
    <PageTransition className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Hidden File Input for Custom Avatar Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleAvatarFileChange}
        className="hidden"
      />

      {/* ====================================================================
          HERO PROFILE BANNER + AVATAR UPLOADER + 3D SKIN PREVIEW
      ==================================================================== */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#090C16] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Dynamic Glowing Banner */}
        <div
          className="relative h-28 w-full overflow-hidden sm:h-32"
          style={{
            background: `radial-gradient(ellipse at 25% 20%, ${bannerColor}48 0%, rgba(139,92,246,0.22) 48%, #060912 100%)`,
          }}
        >
          <div className="dot-matrix-overlay absolute inset-0 opacity-70" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${bannerColor}88, transparent)`,
            }}
          />

          <div className="absolute right-4 top-4 flex items-center gap-2">
            <Link
              href={`/profile/${encodeURIComponent(user.username)}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-[#F5F7FA] backdrop-blur-md transition hover:border-white/30"
            >
              <span>Public Profile</span>
              <ExternalLink className="h-3 w-3 text-[#00D2FF]" />
            </Link>
          </div>
        </div>

        {/* Cleanly Padded Identity Bar (only avatar slightly overlaps banner) */}
        <div className="relative z-10 px-5 pb-6 pt-4 sm:px-8 sm:pt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start">
              {/* Interactive Custom Avatar + Camera Trigger */}
              <div className="group relative z-20 -mt-14 shrink-0 sm:-mt-16">
                <div
                  className="rounded-2xl border-4 border-[#090C16] bg-[#05070D] p-0.5 shadow-2xl"
                  style={{ boxShadow: `0 0 28px ${bannerColor}35` }}
                >
                  <McAvatar
                    username={effectiveIgn}
                    customAvatarUrl={user.avatarUrl}
                    size={88}
                    className="rounded-xl"
                  />
                </div>
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload custom profile picture"
                  className="absolute -bottom-1.5 -right-1.5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#0B1020] text-[#00D2FF] shadow-lg transition hover:scale-105 hover:bg-[#00D2FF] hover:text-[#05070D]"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="display-heading text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                    {user.displayName}
                  </h1>
                  <RankBadge rank={roleToRankId(user.role)} size="md" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-xs text-slate-400">
                  <span className="text-[#00D2FF]">@{user.username}</span>
                  {user.minecraftIgn && (
                    <span>• IGN: {user.minecraftIgn}</span>
                  )}
                  {user.discordUsername && (
                    <span>• Discord: {user.discordUsername}</span>
                  )}
                  <span>• Joined {formatShortDate(user.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isStaff && (
                <Link
                  href="/staff"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E83BF5]/45 bg-gradient-to-r from-[#00D2FF]/15 to-[#E83BF5]/20 px-4 py-2 text-xs font-bold text-[#F5F7FA] transition hover:border-[#00D2FF]/60"
                >
                  <Shield className="h-3.5 w-3.5 text-[#E83BF5]" />
                  <span>Open Staff Command Center</span>
                </Link>
              )}

              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00D2FF]/50"
              >
                <Upload className="h-3.5 w-3.5 text-[#00D2FF]" />
                <span>
                  {uploadingAvatar ? "Uploading..." : "Upload Picture"}
                </span>
              </button>

              {user.avatarUrl && (
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={handleResetToMcHead}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.025] px-3 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                  <span>Use MC Head</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Gliding Navigation Tabs */}
          <div className="no-scrollbar mt-6 flex gap-1.5 overflow-x-auto border-t border-white/[0.08] pt-4">
            {(
              [
                {
                  id: "overview",
                  label: "Overview & Network Sync",
                  icon: Sparkles,
                },
                { id: "edit", label: "Edit Profile", icon: Settings },
                { id: "activity", label: "My Activity", icon: MessageSquare },
                {
                  id: "security",
                  label: "Connected Accounts & Security",
                  icon: ShieldCheck,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "text-[#F5F7FA]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="profile-active-tab"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-xl border border-white/[0.14] bg-white/[0.08]"
                    />
                  )}
                  <Icon
                    className="h-3.5 w-3.5"
                    style={{ color: active ? bannerColor : undefined }}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ====================================================================
          TAB CONTENT PANES
      ==================================================================== */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {/* ================= TAB 1: OVERVIEW & NETWORK SYNC ================= */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: AAA_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Left Column: 3D Minecraft Skin Showcase + Bio */}
              <div className="space-y-6 lg:col-span-4">
                <SpotlightCard
                  accent={bannerColor}
                  className="flex flex-col items-center p-6 text-center"
                >
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-widest text-slate-400">
                    Synced Minecraft Skin
                  </p>
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="mt-5 will-change-transform"
                  >
                    <McAvatar
                      username={effectiveIgn}
                      variant="body"
                      size={88}
                    />
                  </motion.div>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-3.5 w-24 rounded-full border border-[#00D2FF]/45 bg-[#00D2FF]/15 blur-[1px]"
                  />
                  <p className="mt-4 font-mono-tech text-sm font-bold text-[#F5F7FA]">
                    {user.minecraftIgn || "No IGN Linked Yet"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {user.bio || "No bio set yet — add one in Edit Profile."}
                  </p>

                  {!user.minecraftIgn && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("edit")}
                      className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/10 px-3.5 text-xs font-semibold text-[#00D2FF]"
                    >
                      Link Minecraft IGN →
                    </button>
                  )}
                </SpotlightCard>
              </div>

              {/* Right Column: Stats + Store Sync + Quick Shortcuts */}
              <div className="space-y-6 lg:col-span-8">
                {/* 5-Metric Bento Strip */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    {
                      label: "Threads",
                      value: stats.threadsCount,
                      color: "#00D2FF",
                    },
                    {
                      label: "Replies",
                      value: stats.repliesCount,
                      color: "#8B5CF6",
                    },
                    {
                      label: "Upvotes",
                      value: stats.upvotesReceived,
                      color: "#34D399",
                    },
                    {
                      label: "Tickets",
                      value: stats.ticketsCount,
                      color: "#38BDF8",
                    },
                    {
                      label: "Applications",
                      value: stats.applicationsCount,
                      color: "#E83BF5",
                    },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#090C16]/90 p-4"
                    >
                      <p
                        className="font-display text-2xl font-bold"
                        style={{ color: m.color }}
                      >
                        {m.value}
                      </p>
                      <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Store & Server Sync Card */}
                <SpotlightCard accent="#00D2FF" lift={false} className="p-6">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#00D2FF]">
                        <ShoppingBag className="h-3 w-3" />
                        Official Store & Server Sync
                      </span>
                      <h2 className="mt-2.5 font-display text-xl font-bold text-[#F5F7FA]">
                        Ready for {siteConfig.serverIp}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        Copy your synced IGN{" "}
                        <span className="font-mono-tech text-slate-200">
                          ({effectiveIgn})
                        </span>{" "}
                        when checking out ranks (`MVP`, `SUPREME`, `GOD`,{" "}
                        `KRYPTON`) on{" "}
                        <span className="font-mono-tech text-slate-200">
                          store.kryptonmc.fun
                        </span>
                        .
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyIgn}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tech text-xs font-semibold text-slate-200 transition hover:border-[#00D2FF]/50"
                      >
                        {copiedIgn ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-[#00D2FF]" />
                        )}
                        <span>{copiedIgn ? "Copied IGN" : "Copy IGN"}</span>
                      </button>

                      <MagneticButton sheen={false}>
                        <a
                          href={siteConfig.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="store-cta-button inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-bold tracking-wide"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Open Store</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </MagneticButton>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/[0.07] pt-4 sm:grid-cols-3">
                    {isStaff && (
                      <Link
                        href="/staff"
                        className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#E83BF5]/45 bg-gradient-to-r from-[#00D2FF]/15 to-[#E83BF5]/20 px-3 text-xs font-bold text-[#F5F7FA] transition hover:border-[#00D2FF]/60 sm:col-span-3"
                      >
                        <Shield className="h-3.5 w-3.5 text-[#E83BF5]" />
                        <span>Open Staff Command Center</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={copyServerIp}
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#05070D] px-3 text-xs font-medium text-slate-300 transition hover:border-[#00D2FF]/45 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5 text-[#00D2FF]" />
                      <span>Copy {siteConfig.serverIp}</span>
                    </button>
                    <Link
                      href="/forums"
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#05070D] px-3 text-xs font-medium text-slate-300 transition hover:border-[#00D2FF]/45 hover:text-white"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-[#E83BF5]" />
                      <span>Post in Forums</span>
                    </Link>
                    <Link
                      href="/support?filter=mine"
                      className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#05070D] px-3 text-xs font-medium text-slate-300 transition hover:border-[#00D2FF]/45 hover:text-white"
                    >
                      <LifeBuoy className="h-3.5 w-3.5 text-emerald-400" />
                      <span>My Support Tickets</span>
                    </Link>
                  </div>
                </SpotlightCard>
              </div>
            </motion.div>
          )}

          {/* ================= TAB 2: EDIT PROFILE ================= */}
          {activeTab === "edit" && (
            <motion.div
              key="edit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: AAA_EASE }}
            >
              <SpotlightCard accent={bannerColor} lift={false} className="p-6 sm:p-8">
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#F5F7FA]">
                        Customize Profile & Identity
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Changes sync immediately across Forum posts, Replies,
                        and Support Tickets.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3.5 py-2 text-xs font-semibold text-[#00D2FF]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Custom Picture (PNG/JPG/WebP)</span>
                      </button>
                    </div>
                  </div>

                  {profileError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Display Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={28}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Unique Username (@handle) *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={20}
                        value={username}
                        onChange={(e) =>
                          setUsername(e.target.value.toLowerCase())
                        }
                        className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 font-mono-tech text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Linked Minecraft IGN
                      </label>
                      <div className="flex items-center gap-2.5">
                        <McAvatar
                          username={minecraftIgn || displayName || "Steve"}
                          size={42}
                          className="rounded-xl"
                        />
                        <input
                          type="text"
                          value={minecraftIgn}
                          onChange={(e) => setMinecraftIgn(e.target.value)}
                          placeholder="e.g. ZXP_GAMING"
                          className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Linked Discord Username
                      </label>
                      <input
                        type="text"
                        value={discordUsername}
                        onChange={(e) => setDiscordUsername(e.target.value)}
                        placeholder="e.g. zxp_member"
                        className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Profile Bio
                      </label>
                      <span className="font-mono-tech text-[10.5px] text-slate-500">
                        {bio.length}/280
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={280}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell the Krypton community your favorite game modes, clan, or playstyle..."
                      className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                  </div>

                  {/* Banner Accent Swatches */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-300">
                      Profile Banner Theme Accent
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {BANNER_SWATCHES.map((sw) => {
                        const selected =
                          bannerColor.toLowerCase() === sw.hex.toLowerCase();
                        return (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => setBannerColor(sw.hex)}
                            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                              selected
                                ? "border-white/40 bg-white/[0.09] text-white"
                                : "border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full"
                              style={{
                                backgroundColor: sw.hex,
                                boxShadow: `0 0 10px ${sw.hex}`,
                              }}
                            />
                            <span>{sw.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-white/[0.08] pt-4">
                    <MagneticButton>
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-6 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                      >
                        <Save className="h-4 w-4" />
                        <span>
                          {savingProfile ? "Saving..." : "Save Profile Changes"}
                        </span>
                      </button>
                    </MagneticButton>
                  </div>
                </form>
              </SpotlightCard>
            </motion.div>
          )}

          {/* ================= TAB 3: MY ACTIVITY ================= */}
          {activeTab === "activity" && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: AAA_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-3"
            >
              {/* Forum Threads */}
              <SpotlightCard accent="#00D2FF" lift={false} className="p-5">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                  <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FA]">
                    <MessageSquare className="h-4 w-4 text-[#00D2FF]" />
                    My Forum Threads ({stats.threadsCount})
                  </span>
                  <Link
                    href="/forums"
                    className="font-mono-tech text-[11px] text-[#00D2FF] hover:underline"
                  >
                    + New
                  </Link>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {loadingActivity ? (
                    <div className="skeleton-bar h-20 rounded-xl" />
                  ) : !activity?.threads.length ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No forum discussions published yet.
                    </p>
                  ) : (
                    activity.threads.map((t) => (
                      <Link
                        key={t.id}
                        href={`/forums/${t.id}`}
                        className="block rounded-xl border border-white/[0.07] bg-[#05070D]/80 p-3 transition hover:border-[#00D2FF]/45"
                      >
                        <span
                          className="font-mono-tech text-[10px]"
                          style={{ color: getCategoryAccent(t.category) }}
                        >
                          {t.category}
                        </span>
                        <p className="mt-1 line-clamp-1 text-xs font-semibold text-[#F5F7FA]">
                          {t.title}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-2 font-mono-tech text-[10.5px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" /> {t.upvotes}
                          </span>
                          <span>• {t.replies.length} replies</span>
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </SpotlightCard>

              {/* Support Tickets */}
              <SpotlightCard accent="#34D399" lift={false} className="p-5">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                  <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FA]">
                    <LifeBuoy className="h-4 w-4 text-emerald-400" />
                    My Tickets ({stats.ticketsCount})
                  </span>
                  <Link
                    href="/support?filter=mine"
                    className="font-mono-tech text-[11px] text-emerald-400 hover:underline"
                  >
                    Open Desk →
                  </Link>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {loadingActivity ? (
                    <div className="skeleton-bar h-20 rounded-xl" />
                  ) : !activity?.tickets.length ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No support tickets submitted yet.
                    </p>
                  ) : (
                    activity.tickets.map((tk) => (
                      <Link
                        key={tk.id}
                        href="/support?filter=mine"
                        className="block rounded-xl border border-white/[0.07] bg-[#05070D]/80 p-3 transition hover:border-emerald-400/45"
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[10px]">
                          <span className="text-[#00D2FF]">{tk.id}</span>
                          <span className="text-slate-400">{tk.status}</span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs font-semibold text-[#F5F7FA]">
                          {tk.subject}
                        </p>
                        <p className="mt-1 font-mono-tech text-[10.5px] text-slate-500">
                          {tk.category} • {timeAgo(tk.updatedAt)}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </SpotlightCard>

              {/* Staff Applications */}
              <SpotlightCard accent="#E83BF5" lift={false} className="p-5">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
                  <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#F5F7FA]">
                    <FileText className="h-4 w-4 text-[#E83BF5]" />
                    Applications ({stats.applicationsCount})
                  </span>
                  <Link
                    href="/apply"
                    className="font-mono-tech text-[11px] text-[#E83BF5] hover:underline"
                  >
                    Roles →
                  </Link>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {loadingActivity ? (
                    <div className="skeleton-bar h-20 rounded-xl" />
                  ) : !activity?.applications.length ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No staff applications submitted yet.
                    </p>
                  ) : (
                    activity.applications.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-white/[0.07] bg-[#05070D]/80 p-3"
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[10px]">
                          <span className="text-[#E83BF5]">{app.id}</span>
                          <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-300">
                            {app.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#F5F7FA]">
                          {app.roleTitle}
                        </p>
                        <p className="mt-1 font-mono-tech text-[10.5px] text-slate-500">
                          {app.department} • {timeAgo(app.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {/* ================= TAB 4: CONNECTED ACCOUNTS & SECURITY ================= */}
          {activeTab === "security" && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: AAA_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Connected Providers */}
              <div className="space-y-4 lg:col-span-5">
                <SpotlightCard accent="#00D2FF" lift={false} className="p-6">
                  <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                    Connected Sign-In Providers
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Primary email:{" "}
                    <span className="font-mono-tech text-slate-200">
                      {user.email}
                    </span>
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {[
                      {
                        id: "credentials" as const,
                        label: "Email & Password",
                        href: null,
                      },
                      {
                        id: "google" as const,
                        label: "Google OAuth 2.0",
                        href: "/api/auth/oauth/google",
                      },
                      {
                        id: "github" as const,
                        label: "GitHub OAuth",
                        href: "/api/auth/oauth/github",
                      },
                    ].map((prov) => {
                      const connected = user.connectedProviders.includes(
                        prov.id
                      );
                      return (
                        <div
                          key={prov.id}
                          className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#05070D] px-4 py-3 text-xs"
                        >
                          <span className="font-medium text-[#F5F7FA]">
                            {prov.label}
                          </span>
                          {connected ? (
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Connected
                            </span>
                          ) : prov.href ? (
                            <a
                              href={prov.href}
                              className="rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[11px] text-[#00D2FF] hover:bg-white/[0.08]"
                            >
                              Connect
                            </a>
                          ) : (
                            <span className="font-mono-tech text-[11px] text-slate-500">
                              Set password →
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 border-t border-white/[0.08] pt-4">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out of This Device</span>
                    </button>
                  </div>
                </SpotlightCard>
              </div>

              {/* Password Management */}
              <div className="lg:col-span-7">
                <SpotlightCard accent="#8B5CF6" lift={false} className="p-6">
                  <div className="flex items-center gap-2.5">
                    <KeyRound className="h-5 w-5 text-[#8B5CF6]" />
                    <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                      Change or Set Password
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Passwords are hashed with salted Node{" "}
                    <code className="font-mono-tech text-slate-300">
                      crypto.scryptSync
                    </code>{" "}
                    before storage.
                  </p>

                  <form onSubmit={handleSavePassword} className="mt-5 space-y-4">
                    {passwordError && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        <span>{passwordError}</span>
                      </div>
                    )}

                    {user.connectedProviders.includes("credentials") && (
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Enter current password"
                          className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          New Password (8+ chars) *
                        </label>
                        <input
                          type="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 8 characters"
                          className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Confirm New Password *
                        </label>
                        <input
                          type="password"
                          required
                          value={confirmNewPassword}
                          onChange={(e) =>
                            setConfirmNewPassword(e.target.value)
                          }
                          placeholder="Repeat new password"
                          className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <MagneticButton>
                        <button
                          type="submit"
                          disabled={savingPassword}
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                        >
                          <Save className="h-4 w-4" />
                          <span>
                            {savingPassword ? "Updating..." : "Update Password"}
                          </span>
                        </button>
                      </MagneticButton>
                    </div>
                  </form>
                </SpotlightCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <div className="skeleton-bar h-56 w-full rounded-3xl" />
        </div>
      }
    >
      <ProfileDashboardInner />
    </Suspense>
  );
}
