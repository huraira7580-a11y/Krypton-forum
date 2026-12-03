"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  FileText,
  KeyRound,
  LifeBuoy,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Pin,
  Search,
  Send,
  Shield,
  ShieldAlert,
  Trash2,
  Unlock,
  User,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import type {
  ForumThread,
  SafeUser,
  SiteBroadcast,
  StaffApplication,
  StaffInvite,
  SupportTicket,
  TicketStatus,
} from "@/types/krypton";
import { formatShortDate, getCategoryAccent, timeAgo } from "@/lib/format";
import { McAvatar } from "@/components/McAvatar";
import { RankBadge } from "@/components/RankBadge";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { useToast } from "@/components/ToastProvider";
import {
  AAA_EASE,
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

type StaffTab =
  | "overview"
  | "tickets"
  | "forums"
  | "applications"
  | "invites";

const STAFF_TITLES = [
  "Helper",
  "Moderator",
  "Support Team",
  "Developer",
  "Designer",
  "Builder",
  "Community Manager",
  "Media Manager",
  "Manager",
];

const BROADCAST_BADGES = ["@everyone", "Important", "Update", "Maintenance"];

interface StaffPanelClientProps {
  currentUser: SafeUser;
  initialBroadcast: SiteBroadcast | null;
  initialTickets: SupportTicket[];
  initialThreads: ForumThread[];
  initialApplications: StaffApplication[];
  initialStaffMembers: SafeUser[];
  initialInvites: StaffInvite[];
}

export function StaffPanelClient({
  currentUser,
  initialBroadcast,
  initialTickets,
  initialThreads,
  initialApplications,
  initialStaffMembers,
  initialInvites,
}: StaffPanelClientProps) {
  const { showToast } = useToast();
  const isOwner = currentUser.role === "Owner";

  const [activeTab, setActiveTab] = useState<StaffTab>("overview");
  const [broadcast, setBroadcast] = useState<SiteBroadcast | null>(
    initialBroadcast
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [threads, setThreads] = useState<ForumThread[]>(initialThreads);
  const [applications, setApplications] =
    useState<StaffApplication[]>(initialApplications);
  const [staffMembers, setStaffMembers] =
    useState<SafeUser[]>(initialStaffMembers);
  const [invites, setInvites] = useState<StaffInvite[]>(initialInvites);

  // Broadcast Form
  const [bcBadge, setBcBadge] = useState(initialBroadcast?.badge || "@everyone");
  const [bcMessage, setBcMessage] = useState(initialBroadcast?.message || "");
  const [bcLinkUrl, setBcLinkUrl] = useState(initialBroadcast?.linkUrl || "");
  const [bcLinkLabel, setBcLinkLabel] = useState(
    initialBroadcast?.linkLabel || ""
  );
  const [savingBc, setSavingBc] = useState(false);

  // Tickets Manager
  const [ticketFilter, setTicketFilter] = useState<"All" | TicketStatus>("All");
  const [ticketSearch, setTicketSearch] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    initialTickets[0]?.id ?? ""
  );
  const [staffReply, setStaffReply] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // Official Announcement Composer
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annTags, setAnnTags] = useState("official, update");
  const [annTriggerBroadcast, setAnnTriggerBroadcast] = useState(true);
  const [postingAnn, setPostingAnn] = useState(false);

  // Applications Review
  const [expandedAppId, setExpandedAppId] = useState<string>(
    initialApplications[0]?.id ?? ""
  );

  // Owner Invites
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteTitle, setInviteTitle] = useState("Moderator");
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [latestInviteLink, setLatestInviteLink] = useState<{
    url: string;
    email: string;
    title: string;
    emailSent: boolean;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const stats = useMemo(
    () => ({
      openTickets: tickets.filter((t) => t.status !== "Resolved").length,
      pendingApplications: applications.filter(
        (a) => a.status === "Received" || a.status === "Under Review"
      ).length,
      totalThreads: threads.length,
      activeStaff: staffMembers.length,
    }),
    [tickets, applications, threads, staffMembers]
  );

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (ticketFilter !== "All" && t.status !== ticketFilter) return false;
      if (ticketSearch.trim()) {
        const q = ticketSearch.trim().toLowerCase();
        return (
          t.id.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.ign.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tickets, ticketFilter, ticketSearch]);

  const activeTicket = useMemo(
    () =>
      filteredTickets.find((t) => t.id === selectedTicketId) ??
      filteredTickets[0] ??
      null,
    [filteredTickets, selectedTicketId]
  );

  const notifyBroadcastUpdated = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("krypton-broadcast-updated"));
    }
  };

  const handlePublishBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcMessage.trim()) {
      showToast("Enter a broadcast message", { kind: "error" });
      return;
    }
    setSavingBc(true);
    try {
      const res = await fetch("/api/staff/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          badge: bcBadge,
          message: bcMessage.trim(),
          linkUrl: bcLinkUrl.trim() || undefined,
          linkLabel: bcLinkLabel.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not publish banner");
      setBroadcast(data.broadcast);
      notifyBroadcastUpdated();
      showToast("Site-wide Ping Banner is live!", { kind: "success" });
    } catch (err) {
      showToast("Broadcast failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setSavingBc(false);
    }
  };

  const handleClearBroadcast = async () => {
    setSavingBc(true);
    try {
      const res = await fetch("/api/staff/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clear: true }),
      });
      if (res.ok) {
        setBroadcast(null);
        setBcMessage("");
        setBcLinkUrl("");
        setBcLinkLabel("");
        notifyBroadcastUpdated();
        showToast("Broadcast banner cleared", { kind: "info" });
      }
    } finally {
      setSavingBc(false);
    }
  };

  const handleStaffTicketReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || staffReply.trim().length < 2) return;
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/staff/tickets/${encodeURIComponent(activeTicket.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: staffReply.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reply");
      setTickets((prev) =>
        prev.map((t) => (t.id === data.ticket.id ? data.ticket : t))
      );
      setStaffReply("");
      showToast(`Official reply sent to ${activeTicket.id}`, {
        kind: "success",
      });
    } catch (err) {
      showToast("Reply failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setSendingReply(false);
    }
  };

  const handleTicketStatus = async (ticketId: string, status: TicketStatus) => {
    const res = await fetch(
      `/api/staff/tickets/${encodeURIComponent(ticketId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      setTickets((prev) =>
        prev.map((t) => (t.id === data.ticket.id ? data.ticket : t))
      );
      showToast(`${ticketId} marked ${status}`, { kind: "success" });
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    const res = await fetch(
      `/api/staff/tickets/${encodeURIComponent(ticketId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      showToast(`Ticket ${ticketId} deleted`, { kind: "info" });
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 4 || annContent.trim().length < 10) {
      showToast("Provide an announcement title & body", { kind: "error" });
      return;
    }
    setPostingAnn(true);
    try {
      const res = await fetch("/api/staff/forums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle.trim(),
          content: annContent.trim(),
          tags: annTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          triggerBroadcast: annTriggerBroadcast,
          broadcastBadge: "@everyone",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish");
      setThreads((prev) => [data.thread, ...prev]);
      if (data.broadcast) {
        setBroadcast(data.broadcast);
        setBcMessage(data.broadcast.message);
        setBcBadge(data.broadcast.badge || "@everyone");
        setBcLinkUrl(data.broadcast.linkUrl || "");
        setBcLinkLabel(data.broadcast.linkLabel || "");
        notifyBroadcastUpdated();
      }
      setAnnTitle("");
      setAnnContent("");
      showToast("Official Announcement published & pinned!", {
        kind: "success",
      });
    } catch (err) {
      showToast("Failed to publish", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setPostingAnn(false);
    }
  };

  const handleModerateThread = async (
    threadId: string,
    updates: { pinned?: boolean; locked?: boolean }
  ) => {
    const res = await fetch(
      `/api/staff/forums/${encodeURIComponent(threadId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      }
    );
    if (res.ok) {
      const data = await res.json();
      setThreads((prev) =>
        prev.map((t) => (t.id === data.thread.id ? data.thread : t))
      );
      showToast("Thread moderation updated", { kind: "success" });
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    const res = await fetch(
      `/api/staff/forums/${encodeURIComponent(threadId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
      showToast("Forum thread deleted", { kind: "info" });
    }
  };

  const handleApplicationStatus = async (
    appId: string,
    status: StaffApplication["status"]
  ) => {
    const res = await fetch(
      `/api/staff/applications/${encodeURIComponent(appId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      setApplications((prev) =>
        prev.map((a) => (a.id === data.application.id ? data.application : a))
      );
      showToast(`Application ${appId} marked ${status}`, { kind: "success" });
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingInvite(true);
    try {
      const res = await fetch("/api/staff/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim().toLowerCase(),
          staffTitle: inviteTitle.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create invite");

      setInvites((prev) => [
        data.invite,
        ...prev.map((i) =>
          i.email === data.invite.email && i.status === "Pending"
            ? { ...i, status: "Revoked" as const }
            : i
        ),
      ]);
      setLatestInviteLink({
        url: data.acceptUrl,
        email: data.invite.email,
        title: data.invite.staffTitle,
        emailSent: Boolean(data.emailResult?.sent),
      });
      setInviteEmail("");
      showToast("Staff Invite created!", {
        description: data.emailResult?.sent
          ? `Invitation email sent to ${data.invite.email}.`
          : "One-Click Invite Link is ready to copy below.",
        kind: "success",
      });
    } catch (err) {
      showToast("Invite failed", {
        description: err instanceof Error ? err.message : "Check email field.",
        kind: "error",
      });
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleCopyText = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedLink(true);
    showToast("Invite link copied to clipboard", { kind: "info" });
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCancelInvite = async (inviteId: string) => {
    const res = await fetch(
      `/api/staff/invites/${encodeURIComponent(inviteId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setInvites((prev) =>
        prev
          .map((i) =>
            i.id === inviteId && i.status === "Pending"
              ? { ...i, status: "Revoked" as const }
              : i
          )
          .filter((i) => !(i.id === inviteId && i.status !== "Pending"))
      );
      showToast("Invite cancelled", { kind: "info" });
    }
  };

  const handleRevokeStaffMember = async (userId: string, name: string) => {
    const res = await fetch(
      `/api/staff/invites/${encodeURIComponent(userId)}?type=member`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok) {
      showToast("Could not revoke access", {
        description: data.error,
        kind: "error",
      });
      return;
    }
    setStaffMembers((prev) => prev.filter((m) => m.id !== userId));
    showToast(`Staff access revoked for ${name}`, { kind: "info" });
  };

  const tabs: {
    id: StaffTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview & Broadcast", icon: Megaphone },
    {
      id: "tickets",
      label: "Support Tickets",
      icon: LifeBuoy,
      badge: stats.openTickets,
    },
    { id: "forums", label: "Forum Moderation", icon: MessageSquare },
    {
      id: "applications",
      label: "Applications",
      icon: FileText,
      badge: stats.pendingApplications,
    },
    ...(isOwner
      ? [
          {
            id: "invites" as const,
            label: "Staff Invites & Access",
            icon: KeyRound,
          },
        ]
      : []),
  ];

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E83BF5]/35 bg-[#E83BF5]/10 px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#E83BF5]">
            {isOwner ? (
              <Crown className="h-3.5 w-3.5" />
            ) : (
              <Shield className="h-3.5 w-3.5" />
            )}
            <span>
              {isOwner ? "Owner Command Center" : "Staff Command Center"}
            </span>
          </div>
          <h1 className="display-heading mt-3 text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
            Krypton Network Operations
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-400">
            <span>
              Signed in as{" "}
              <span className="font-semibold text-[#F5F7FA]">
                {currentUser.displayName}
              </span>{" "}
              ({currentUser.staffTitle || currentUser.role})
            </span>
            <Link
              href="/profile"
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-[#00D2FF] transition hover:border-[#00D2FF]/50 hover:bg-white/[0.08]"
            >
              <User className="h-3.5 w-3.5" />
              <span>My Profile</span>
            </Link>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#090C16]/90 p-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-[#F5F7FA]"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="staff-panel-tab"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-white/15 bg-white/[0.09]"
                  />
                )}
                <Icon className="h-3.5 w-3.5 text-[#00D2FF]" />
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <span className="rounded-full bg-[#00D2FF]/20 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#00D2FF]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-7">
        <AnimatePresence mode="wait">
          {/* ================= TAB 1: OVERVIEW & BROADCAST ================= */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="space-y-6"
            >
              {/* 4 Live Metrics */}
              <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                {[
                  {
                    label: "Open Tickets",
                    value: stats.openTickets,
                    color: "#00D2FF",
                    tab: "tickets" as StaffTab,
                  },
                  {
                    label: "Pending Applications",
                    value: stats.pendingApplications,
                    color: "#E83BF5",
                    tab: "applications" as StaffTab,
                  },
                  {
                    label: "Total Forum Threads",
                    value: stats.totalThreads,
                    color: "#8B5CF6",
                    tab: "forums" as StaffTab,
                  },
                  {
                    label: "Active Staff",
                    value: stats.activeStaff,
                    color: "#34D399",
                    tab: isOwner ? ("invites" as StaffTab) : ("overview" as StaffTab),
                  },
                ].map((card) => (
                  <SpotlightCard
                    key={card.label}
                    accent={card.color}
                    onClick={() => setActiveTab(card.tab)}
                    className="cursor-pointer p-5"
                  >
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                      {card.label}
                    </p>
                    <p
                      className="mt-2 font-display text-3xl font-bold"
                      style={{ color: card.color }}
                    >
                      {card.value}
                    </p>
                  </SpotlightCard>
                ))}
              </div>

              {/* Site-Wide Announcement Ping Banner Manager */}
              <SpotlightCard accent="#00D2FF" lift={false} className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#F5F7FA]">
                      <Megaphone className="h-5 w-5 text-[#00D2FF]" />
                      Site-Wide Announcement Ping Banner
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Publish a live alert bar at the top of Krypton Network for
                      all visitors immediately.
                    </p>
                  </div>
                  {broadcast && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono-tech text-[11px] font-semibold text-emerald-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      Active Live Banner
                    </span>
                  )}
                </div>

                <form onSubmit={handlePublishBroadcast} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Ping Badge
                      </label>
                      <select
                        value={bcBadge}
                        onChange={(e) => setBcBadge(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      >
                        {BROADCAST_BADGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Banner Message *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={240}
                        value={bcMessage}
                        onChange={(e) => setBcMessage(e.target.value)}
                        placeholder="e.g. Lifesteal Season 1 starts Saturday at 6 PM UTC — join play.kryptonmc.fun!"
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Optional Link URL (e.g. /forums or https://...)
                      </label>
                      <input
                        type="text"
                        value={bcLinkUrl}
                        onChange={(e) => setBcLinkUrl(e.target.value)}
                        placeholder="/forums"
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Optional Link Label
                      </label>
                      <input
                        type="text"
                        value={bcLinkLabel}
                        onChange={(e) => setBcLinkLabel(e.target.value)}
                        placeholder="Read Patch Notes"
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    {broadcast ? (
                      <button
                        type="button"
                        disabled={savingBc}
                        onClick={handleClearBroadcast}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear Active Banner</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">
                        No banner is currently active.
                      </span>
                    )}

                    <button
                      type="submit"
                      disabled={savingBc}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                    >
                      <Megaphone className="h-3.5 w-3.5" />
                      <span>
                        {savingBc ? "Publishing..." : "Publish Live Ping Banner"}
                      </span>
                    </button>
                  </div>
                </form>
              </SpotlightCard>
            </motion.div>
          )}

          {/* ================= TAB 2: SUPPORT TICKETS MANAGER ================= */}
          {activeTab === "tickets" && (
            <motion.div
              key="tickets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="space-y-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder="Search #ID, IGN, or subject..."
                    className="min-h-[42px] w-full rounded-xl border border-white/[0.1] bg-[#090C16] py-2 pl-9 pr-3 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Open", "In Progress", "Resolved"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTicketFilter(st)}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          ticketFilter === st
                            ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#00D2FF]"
                            : "border-white/[0.08] bg-[#090C16] text-slate-400 hover:text-white"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#090C16]/90 lg:grid-cols-12">
                <div className="max-h-[560px] divide-y divide-white/[0.06] overflow-y-auto border-b border-white/[0.08] lg:col-span-4 lg:border-b-0 lg:border-r">
                  {filteredTickets.length === 0 ? (
                    <p className="p-8 text-center text-xs text-slate-500">
                      No tickets in this queue.
                    </p>
                  ) : (
                    filteredTickets.map((t) => {
                      const selected = activeTicket?.id === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className={`block w-full px-4 py-3.5 text-left transition ${
                            selected ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono-tech text-[11px]">
                            <span className="font-semibold text-[#00D2FF]">
                              {t.id}
                            </span>
                            <span className="text-slate-400">{t.status}</span>
                          </div>
                          <p className="mt-1 line-clamp-1 text-sm font-semibold text-[#F5F7FA]">
                            {t.subject}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {t.ign} • {t.category} • {timeAgo(t.updatedAt)}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="flex min-h-[500px] flex-col lg:col-span-8">
                  {activeTicket ? (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] bg-[#060911] p-5">
                        <div>
                          <p className="font-mono-tech text-xs text-[#00D2FF]">
                            {activeTicket.id} • {activeTicket.category} •{" "}
                            {activeTicket.priority}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-bold text-[#F5F7FA]">
                            {activeTicket.subject}
                          </h3>
                          <p className="mt-1 font-mono-tech text-xs text-slate-400">
                            IGN: {activeTicket.ign} • Discord:{" "}
                            {activeTicket.discord}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={activeTicket.status}
                            onChange={(e) =>
                              handleTicketStatus(
                                activeTicket.id,
                                e.target.value as TicketStatus
                              )
                            }
                            className="min-h-[38px] rounded-lg border border-white/15 bg-[#05070D] px-2.5 text-xs font-semibold text-[#F5F7FA]"
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleDeleteTicket(activeTicket.id)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      <div className="max-h-[380px] flex-1 space-y-3 overflow-y-auto p-5">
                        {activeTicket.messages.map((m) => (
                          <div
                            key={m.id}
                            className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                              m.role === "Staff"
                                ? "border-[#00D2FF]/30 bg-[#00D2FF]/[0.05]"
                                : "border-white/[0.07] bg-[#05070D]/70"
                            }`}
                          >
                            <McAvatar
                              username={m.sender}
                              customAvatarUrl={m.senderAvatarUrl}
                              size={32}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-[#F5F7FA]">
                                    {m.sender}
                                  </span>
                                  {m.role === "Staff" && (
                                    <RankBadge rank={m.rank ?? "Moderator"} />
                                  )}
                                </div>
                                <span className="font-mono-tech text-[10.5px] text-slate-500">
                                  {timeAgo(m.createdAt)}
                                </span>
                              </div>
                              <div className="mt-1.5">
                                <MarkdownRenderer
                                  content={m.content}
                                  className="text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={handleStaffTicketReply}
                        className="flex items-center gap-2.5 border-t border-white/[0.08] bg-[#060911] p-4"
                      >
                        <input
                          type="text"
                          value={staffReply}
                          onChange={(e) => setStaffReply(e.target.value)}
                          placeholder={`Reply as [${isOwner ? "OWNER" : "STAFF"}] ${currentUser.displayName}...`}
                          className="min-h-[44px] flex-1 rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                        <button
                          type="submit"
                          disabled={sendingReply}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#00D2FF] px-4 font-display text-xs font-bold text-[#05070D] transition hover:brightness-110 disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Send Staff Reply</span>
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="flex flex-1 items-center justify-center p-10 text-sm text-slate-500">
                      Select a ticket to manage.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= TAB 3: FORUM MODERATION & ANNOUNCEMENTS ================= */}
          {activeTab === "forums" && (
            <motion.div
              key="forums"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Quick Official Announcement Composer */}
              <div className="lg:col-span-5">
                <SpotlightCard accent="#E83BF5" lift={false} className="p-6">
                  <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                    Post Official Announcement
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Auto-posts to Announcements, pinned & marked Official.
                  </p>

                  <form
                    onSubmit={handlePostAnnouncement}
                    className="mt-4 space-y-3.5"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Headline *
                      </label>
                      <input
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="e.g. BedWars Tournament & Balance Update"
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={annTags}
                        onChange={(e) => setAnnTags(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Announcement Body (Markdown supported) *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={annContent}
                        onChange={(e) => setAnnContent(e.target.value)}
                        placeholder="Write the official patch notes or event announcement..."
                        className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#05070D] px-3.5 py-2.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={annTriggerBroadcast}
                        onChange={(e) =>
                          setAnnTriggerBroadcast(e.target.checked)
                        }
                        className="h-4 w-4 accent-[#00D2FF]"
                      />
                      <span>
                        Also trigger live top Site-Wide Ping Banner (@everyone)
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={postingAnn}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                    >
                      <Megaphone className="h-4 w-4" />
                      <span>
                        {postingAnn
                          ? "Publishing..."
                          : "Publish Official Announcement"}
                      </span>
                    </button>
                  </form>
                </SpotlightCard>
              </div>

              {/* Forum Thread Moderation Table */}
              <div className="lg:col-span-7">
                <SpotlightCard accent="#00D2FF" lift={false} className="p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                    <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                      All Forum Discussions ({threads.length})
                    </h2>
                    <Link
                      href="/forums"
                      className="font-mono-tech text-xs text-[#00D2FF] hover:underline"
                    >
                      View Forums →
                    </Link>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {threads.map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#05070D]/80 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
                            <span
                              className="font-mono-tech font-semibold"
                              style={{ color: getCategoryAccent(t.category) }}
                            >
                              {t.category}
                            </span>
                            {t.pinned && (
                              <span className="rounded bg-[#00D2FF]/15 px-1.5 py-0.5 font-mono-tech text-[#00D2FF]">
                                Pinned
                              </span>
                            )}
                            {t.locked && (
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono-tech text-amber-300">
                                Locked
                              </span>
                            )}
                          </div>
                          <Link
                            href={`/forums/${t.id}`}
                            className="mt-1 block truncate text-sm font-semibold text-[#F5F7FA] hover:text-[#00D2FF]"
                          >
                            {t.title}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            by {t.author} • {t.replies.length} replies •{" "}
                            {timeAgo(t.updatedAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleModerateThread(t.id, { pinned: !t.pinned })
                            }
                            className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                              t.pinned
                                ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#00D2FF]"
                                : "border-white/10 text-slate-300 hover:text-white"
                            }`}
                          >
                            <Pin className="h-3 w-3" />
                            <span>{t.pinned ? "Unpin" : "Pin"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleModerateThread(t.id, { locked: !t.locked })
                            }
                            className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition ${
                              t.locked
                                ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                                : "border-white/10 text-slate-300 hover:text-white"
                            }`}
                          >
                            {t.locked ? (
                              <Unlock className="h-3 w-3" />
                            ) : (
                              <Lock className="h-3 w-3" />
                            )}
                            <span>{t.locked ? "Unlock" : "Lock"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteThread(t.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                            aria-label="Delete thread"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </div>
            </motion.div>
          )}

          {/* ================= TAB 4: STAFF APPLICATIONS REVIEW ================= */}
          {activeTab === "applications" && (
            <motion.div
              key="applications"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="space-y-4"
            >
              {applications.length === 0 ? (
                <SpotlightCard accent="#8B5CF6" lift={false} className="p-10 text-center">
                  <p className="font-display text-base font-bold text-[#F5F7FA]">
                    No Staff Applications Submitted Yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Submissions from /apply will appear here automatically.
                  </p>
                </SpotlightCard>
              ) : (
                applications.map((app) => {
                  const expanded = expandedAppId === app.id;
                  return (
                    <SpotlightCard
                      key={app.id}
                      accent="#00D2FF"
                      lift={false}
                      className="p-5 sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3.5">
                          <McAvatar username={app.ign} size={44} />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tech text-xs font-bold text-[#00D2FF]">
                                {app.id}
                              </span>
                              <span className="font-display text-base font-bold text-[#F5F7FA]">
                                {app.ign}
                              </span>
                              <span className="rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono-tech text-[10.5px] text-slate-300">
                                {app.roleTitle}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${
                                  app.status === "Accepted"
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : app.status === "Rejected"
                                    ? "bg-rose-500/15 text-rose-300"
                                    : app.status === "Under Review"
                                    ? "bg-amber-400/15 text-amber-300"
                                    : "bg-sky-400/15 text-sky-300"
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
                              Discord: {app.discord} • Age: {app.age} •{" "}
                              {app.timezone} • {app.availability}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAppId(expanded ? "" : app.id)
                            }
                            className="min-h-[38px] rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-slate-200"
                          >
                            {expanded ? "Hide Answers" : "Inspect Answers"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "Accepted")
                            }
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-400/15 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/25"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "Under Review")
                            }
                            className="min-h-[38px] rounded-lg border border-amber-400/40 bg-amber-400/12 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
                          >
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "Rejected")
                            }
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/12 px-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 text-xs text-slate-300 md:grid-cols-2">
                          <div className="rounded-xl border border-white/[0.07] bg-[#05070D] p-4">
                            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                              Previous Experience
                            </p>
                            <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">
                              {app.experience}
                            </p>
                            {app.portfolioUrl && (
                              <a
                                href={app.portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex items-center gap-1 font-mono-tech text-[#00D2FF] hover:underline"
                              >
                                Portfolio Link <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div className="rounded-xl border border-white/[0.07] bg-[#05070D] p-4">
                              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                                Why Krypton Network?
                              </p>
                              <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">
                                {app.whyKrypton}
                              </p>
                            </div>
                            <div className="rounded-xl border border-white/[0.07] bg-[#05070D] p-4">
                              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                                Scenario Response
                              </p>
                              <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">
                                {app.scenarioAnswer}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </SpotlightCard>
                  );
                })
              )}
            </motion.div>
          )}

          {/* ================= TAB 5: OWNER-ONLY STAFF INVITES & ACCESS ================= */}
          {activeTab === "invites" && isOwner && (
            <motion.div
              key="invites"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Send Staff Invite Card */}
              <div className="space-y-5 lg:col-span-5">
                <SpotlightCard accent="#E83BF5" lift={false} className="p-6">
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-[#E83BF5]" />
                    <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                      Send Staff Invite
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Generates a cryptographically secure, single-use 7-day
                    invite link locked to the recipient&apos;s email.
                  </p>

                  <form onSubmit={handleSendInvite} className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Staff Member Email *
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                          type="email"
                          required
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          placeholder="mod@example.com"
                          className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2 pl-10 pr-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Staff Title *
                      </label>
                      <select
                        value={inviteTitle}
                        onChange={(e) => setInviteTitle(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      >
                        {STAFF_TITLES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingInvite}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {creatingInvite ? "Generating..." : "Send Staff Invite"}
                      </span>
                    </button>
                  </form>

                  {/* Instant One-Click Invite Link Display */}
                  {latestInviteLink && (
                    <div className="mt-5 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/[0.07] p-4">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tech font-bold text-[#00D2FF]">
                          One-Click Invite Link Ready
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 font-mono-tech text-[10px] text-slate-200">
                          {latestInviteLink.emailSent
                            ? "Email Sent"
                            : "Copy & DM"}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300">
                        For <strong>{latestInviteLink.email}</strong> (
                        {latestInviteLink.title})
                      </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={latestInviteLink.url}
                          className="min-h-[38px] flex-1 truncate rounded-lg border border-white/15 bg-[#05070D] px-2.5 font-mono-tech text-[11px] text-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopyText(latestInviteLink.url)}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg bg-[#00D2FF] px-3 font-mono-tech text-[11px] font-bold text-[#05070D]"
                        >
                          {copiedLink ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedLink ? "Copied" : "Copy Link"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </SpotlightCard>
              </div>

              {/* Active Staff + Pending Invites Lists */}
              <div className="space-y-6 lg:col-span-7">
                {/* Active Staff Roster */}
                <SpotlightCard accent="#34D399" lift={false} className="p-6">
                  <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3.5">
                    <Users className="h-4 w-4 text-emerald-400" />
                    <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                      Active Staff & Owners ({staffMembers.length})
                    </h2>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {staffMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#05070D]/80 p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <McAvatar
                            username={member.minecraftIgn || member.displayName}
                            customAvatarUrl={member.avatarUrl}
                            size={36}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#F5F7FA]">
                                {member.displayName}
                              </span>
                              <span className="rounded border border-white/15 bg-white/[0.05] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#00D2FF]">
                                {member.staffTitle || member.role}
                              </span>
                            </div>
                            <p className="font-mono-tech text-[11px] text-slate-500">
                              {member.email} • @{member.username}
                            </p>
                          </div>
                        </div>

                        {member.role !== "Owner" ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleRevokeStaffMember(
                                member.id,
                                member.displayName
                              )
                            }
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            <span>Revoke Access</span>
                          </button>
                        ) : (
                          <span className="font-mono-tech text-[11px] font-semibold text-amber-300">
                            Protected Owner
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </SpotlightCard>

                {/* Pending & Recent Invites */}
                <SpotlightCard accent="#00D2FF" lift={false} className="p-6">
                  <h2 className="border-b border-white/[0.08] pb-3.5 font-display text-lg font-bold text-[#F5F7FA]">
                    Staff Invitations ({invites.length})
                  </h2>

                  {invites.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No staff invites sent yet.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {invites.map((inv) => {
                        const invitePath = `/staff/invite/${inv.token}`;
                        const fullUrl =
                          typeof window !== "undefined"
                            ? `${window.location.origin}${invitePath}`
                            : invitePath;
                        return (
                          <div
                            key={inv.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#05070D]/80 p-3.5 text-xs"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-[#F5F7FA]">
                                  {inv.email}
                                </span>
                                <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono-tech text-[10px] text-[#00D2FF]">
                                  {inv.staffTitle}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                                    inv.status === "Accepted"
                                      ? "bg-emerald-400/15 text-emerald-300"
                                      : inv.status === "Pending"
                                      ? "bg-amber-400/15 text-amber-300"
                                      : "bg-slate-600/25 text-slate-400"
                                  }`}
                                >
                                  {inv.status}
                                </span>
                              </div>
                              <p className="mt-1 font-mono-tech text-[10.5px] text-slate-500">
                                Created {formatShortDate(inv.createdAt)} •
                                Expires {formatShortDate(inv.expiresAt)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {inv.status === "Pending" && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(fullUrl)}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#00D2FF]/40 bg-[#00D2FF]/10 px-2.5 font-mono-tech text-[11px] font-semibold text-[#00D2FF]"
                                >
                                  <Copy className="h-3 w-3" />
                                  Copy Link
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCancelInvite(inv.id)}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-3 w-3" />
                                {inv.status === "Pending" ? "Cancel" : "Remove"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </SpotlightCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
