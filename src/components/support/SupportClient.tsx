"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  HelpCircle,
  Link2,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type {
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types/krypton";
import { timeAgo } from "@/lib/format";
import {
  isMeaningfulText,
  validateDiscordUsername,
  validateMinecraftIgn,
  validateUrlField,
} from "@/lib/validation";
import { McAvatar } from "@/components/McAvatar";
import { RankBadge } from "@/components/RankBadge";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/context/AuthContext";
import {
  AAA_EASE,
  MagneticButton,
  PageTransition,
  ScrollReveal,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const TRIAGE_TILES: {
  category: TicketCategory;
  description: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: "Store & Purchases",
    description: "Missing ranks, checkout receipts, or upgrades.",
    accent: "#00D2FF",
    icon: ShoppingBag,
  },
  {
    category: "Ban / Mute Appeal",
    description: "Submit an honest appeal for Moderation review.",
    accent: "#FB7185",
    icon: ShieldAlert,
  },
  {
    category: "Bug Report",
    description: "Report gameplay glitches or map snags.",
    accent: "#FBBF24",
    icon: Bug,
  },
  {
    category: "Player Report",
    description: "Submit clip evidence of cheaters or abuse.",
    accent: "#E83BF5",
    icon: AlertTriangle,
  },
  {
    category: "Creator / Partner",
    description: "Media rank, sponsorships, or event collabs.",
    accent: "#34D399",
    icon: Sparkles,
  },
  {
    category: "General Help",
    description: "Account security, realm rules, or anything else.",
    accent: "#8B5CF6",
    icon: HelpCircle,
  },
];

const PRIORITIES: TicketPriority[] = ["Low", "Normal", "High", "Urgent"];

const STATUS_STYLE: Record<
  TicketStatus,
  { color: string; bg: string; border: string }
> = {
  Open: {
    color: "#38BDF8",
    bg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(56, 189, 248, 0.35)",
  },
  "In Progress": {
    color: "#FBBF24",
    bg: "rgba(251, 191, 36, 0.12)",
    border: "rgba(251, 191, 36, 0.35)",
  },
  Resolved: {
    color: "#34D399",
    bg: "rgba(52, 211, 153, 0.12)",
    border: "rgba(52, 211, 153, 0.35)",
  },
};

const PRIORITY_DOT: Record<TicketPriority, string> = {
  Low: "#64748B",
  Normal: "#38BDF8",
  High: "#FBBF24",
  Urgent: "#FB7185",
};

const FAQ_TABS = [
  "All",
  "Getting Started",
  "Store & Ranks",
  "Rules & Appeals",
  "Staff",
] as const;

type WorkspaceFilter = "All" | "My Tickets" | TicketStatus;

export function SupportClient({
  initialTickets,
}: {
  initialTickets: SupportTicket[];
}) {
  const { showToast } = useToast();
  const { user } = useAuth();
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [selectedId, setSelectedId] = useState<string>(
    initialTickets[0]?.id ?? ""
  );
  // Mobile Master-Detail state: false = show Ticket List on < lg; true = show Conversation View on < lg
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const [statusFilter, setStatusFilter] = useState<WorkspaceFilter>("All");
  const [ticketSearch, setTicketSearch] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Slide-Over / Bottom-Sheet New Ticket Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createdReceipt, setCreatedReceipt] = useState<SupportTicket | null>(
    null
  );
  const [category, setCategory] = useState<TicketCategory>("Store & Purchases");
  const [ign, setIgn] = useState("");
  const [discord, setDiscord] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Normal");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [creating, setCreating] = useState(false);

  // Live Reply Composer
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  // FAQ State
  const [faqTab, setFaqTab] = useState<(typeof FAQ_TABS)[number]>("All");
  const [faqSearch, setFaqSearch] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string>(
    siteConfig.faqs[0]?.id ?? ""
  );

  // Auto-fill IGN & Discord from authenticated user
  useEffect(() => {
    if (!user) return;
    if (!ign && user.minecraftIgn) setIgn(user.minecraftIgn);
    if (!discord && user.discordUsername) setDiscord(user.discordUsername);
  }, [user, ign, discord]);

  // Honor ?filter=mine URL query
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("filter") === "mine") {
      setStatusFilter("My Tickets");
    }
  }, []);

  // Lock body scroll when New Ticket drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const openTriageDrawer = (cat: TicketCategory) => {
    setCategory(cat);
    setCreatedReceipt(null);
    setTouched({});
    setDrawerOpen(true);
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter === "My Tickets") {
        if (!user) return false;
        const matchUser =
          t.userId === user.id ||
          (t.username && t.username === user.username) ||
          (user.minecraftIgn &&
            t.ign.toLowerCase() === user.minecraftIgn.toLowerCase());
        if (!matchUser) return false;
      } else if (statusFilter !== "All" && t.status !== statusFilter) {
        return false;
      }

      if (ticketSearch.trim()) {
        const q = ticketSearch.trim().toLowerCase();
        return (
          t.id.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.ign.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tickets, statusFilter, ticketSearch, user]);

  const activeTicket = useMemo(
    () =>
      filteredTickets.find((t) => t.id === selectedId) ??
      filteredTickets[0] ??
      null,
    [selectedId, filteredTickets]
  );

  const filteredFaqs = useMemo(() => {
    return siteConfig.faqs.filter((f) => {
      if (faqTab !== "All" && f.category !== faqTab) return false;
      if (faqSearch.trim()) {
        const q = faqSearch.trim().toLowerCase();
        return (
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [faqTab, faqSearch]);

  // Real-time Validation Checks
  const ignCheck = validateMinecraftIgn(ign);
  const discordCheck = validateDiscordUsername(discord);
  const subjectCheck = isMeaningfulText(subject, 10, 3, "Subject");
  const descCheck = isMeaningfulText(
    description,
    30,
    6,
    "Detailed description"
  );
  const evidenceCheck = validateUrlField(evidenceUrl, {
    required: false,
    httpsOnly: true,
    label: "Evidence link",
  });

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

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      ign: true,
      discord: true,
      subject: true,
      description: true,
      evidenceUrl: true,
    });

    if (
      !ignCheck.valid ||
      !discordCheck.valid ||
      !subjectCheck.valid ||
      !descCheck.valid ||
      !evidenceCheck.valid
    ) {
      showToast("Please fix highlighted fields", {
        description:
          ignCheck.error ||
          discordCheck.error ||
          subjectCheck.error ||
          descCheck.error ||
          evidenceCheck.error,
        kind: "error",
      });
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          ign: ign.trim(),
          discord: discord.trim().toLowerCase(),
          priority,
          subject: subject.trim(),
          description: description.trim(),
          evidenceUrl: evidenceUrl.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create ticket");

      const created = data.ticket as SupportTicket;
      setTickets((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setStatusFilter("All");
      setCreatedReceipt(created);
      setSubject("");
      setDescription("");
      setEvidenceUrl("");
      setTouched({});

      showToast(`Ticket ${created.id} opened`, {
        description: "Live workspace ready — staff have been notified.",
        kind: "success",
      });
    } catch (err) {
      showToast("Submission failed", {
        description:
          err instanceof Error ? err.message : "Check required fields.",
        kind: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  const jumpToCreatedTicket = (ticket: SupportTicket) => {
    setSelectedId(ticket.id);
    setMobileShowDetail(true);
    setDrawerOpen(false);
    setCreatedReceipt(null);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || replyText.trim().length < 2) return;
    setSending(true);
    try {
      const senderName = user
        ? user.minecraftIgn || user.displayName
        : activeTicket.ign;
      const res = await fetch(
        `/api/tickets/${encodeURIComponent(activeTicket.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: senderName,
            content: replyText,
            role: "User",
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message");

      const updated = data.ticket as SupportTicket;
      setTickets((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
      setReplyText("");
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    } catch (err) {
      showToast("Message failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async (ticket: SupportTicket) => {
    const next: TicketStatus =
      ticket.status === "Resolved" ? "Open" : "Resolved";
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(ticket.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        const data = await res.json();
        const updated = data.ticket as SupportTicket;
        setTickets((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
        showToast(`Ticket ${updated.id} marked ${next}`, { kind: "success" });
      }
    } catch {
      // Ignore
    }
  };

  const filterTabs: WorkspaceFilter[] = user
    ? ["All", "My Tickets", "Open", "In Progress", "Resolved"]
    : ["All", "Open", "In Progress", "Resolved"];

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:gap-5 sm:pb-7 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              Player Helpdesk
            </p>
            <h1 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
              Support & Ticket Portal
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Select a category tile below to open a ticket, or track and reply
              to active requests in real time.
            </p>
          </div>

          <MagneticButton>
            <button
              type="button"
              onClick={() => {
                setCreatedReceipt(null);
                setTouched({});
                setDrawerOpen(true);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Open New Ticket</span>
            </button>
          </MagneticButton>
        </div>
      </ScrollReveal>

      {/* ====================================================================
          6 QUICK-TRIAGE CATEGORY TILES
      ==================================================================== */}
      <section className="mt-8">
        <p className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Quick Issue Triage — Tap to Start a Ticket
        </p>
        <StaggerContainer className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRIAGE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <StaggerItem key={tile.category}>
                <SpotlightCard
                  accent={tile.accent}
                  onClick={() => openTriageDrawer(tile.category)}
                  className="cursor-pointer p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover/spot:-translate-y-0.5 group-hover/spot:scale-110"
                      style={{
                        color: tile.accent,
                        borderColor: `${tile.accent}44`,
                        backgroundColor: `${tile.accent}14`,
                        boxShadow: `0 0 18px ${tile.accent}20`,
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold text-[#F5F7FA] transition-colors group-hover/spot:text-white">
                          {tile.category}
                        </p>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover/spot:translate-x-0.5 group-hover/spot:opacity-100"
                          style={{ color: tile.accent }}
                        />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {tile.description}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* ====================================================================
          MASTER-DETAIL MOBILE / SPLIT-PANE DESKTOP TICKET WORKSPACE
      ==================================================================== */}
      <div ref={workspaceRef}>
        <ScrollReveal className="mt-12">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-display text-xl font-bold text-[#F5F7FA]">
              Ticket Workspace
            </h2>
            {/* Gliding Status & "My Tickets" Filter Pills */}
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090C16]/85 p-1">
              {filterTabs.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setMobileShowDetail(false);
                    }}
                    className={`relative min-h-[36px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "text-[#F5F7FA]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ticket-filter-pill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                        className="absolute inset-0 -z-10 rounded-lg border border-white/15 bg-white/[0.09]"
                      />
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      {st === "My Tickets" && (
                        <User className="h-3 w-3 text-[#00D2FF]" />
                      )}
                      {st}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#090C16]/90 lg:grid-cols-12">
            {/* Left Pane: Searchable Ticket List (Master view on < lg when !mobileShowDetail, always visible on lg+) */}
            <div
              className={`border-white/[0.08] lg:col-span-4 lg:block lg:border-r ${
                mobileShowDetail ? "hidden" : "block"
              }`}
            >
              <div className="border-b border-white/[0.07] p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder="Filter by #ID, IGN, or subject..."
                    className="min-h-[42px] w-full rounded-lg border border-white/[0.08] bg-[#05070D] py-2 pl-9 pr-3 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF]/65 sm:text-xs"
                  />
                </div>
              </div>

              <div className="max-h-[540px] divide-y divide-white/[0.06] overflow-y-auto">
                {filteredTickets.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    {statusFilter === "My Tickets"
                      ? "You haven't opened any tickets with this account yet."
                      : "No tickets match this filter."}
                  </div>
                ) : (
                  filteredTickets.map((t) => {
                    const st = STATUS_STYLE[t.status];
                    const selected = activeTicket?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(t.id);
                          setMobileShowDetail(true);
                        }}
                        className="relative block w-full px-4 py-4 text-left transition hover:bg-white/[0.025] active:bg-white/[0.05]"
                      >
                        {selected && (
                          <>
                            <motion.span
                              layoutId="active-ticket-bg"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="hidden bg-white/[0.06] lg:absolute lg:inset-0 lg:block"
                            />
                            <motion.span
                              layoutId="active-ticket-bar"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="hidden rounded-r-full bg-[#00D2FF] lg:absolute lg:inset-y-2 lg:left-0 lg:block lg:w-[3px]"
                            />
                          </>
                        )}

                        <div className="relative z-10">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold text-[#F5F7FA]">
                              <span
                                className="h-2 w-2 animate-pulse rounded-full"
                                style={{
                                  backgroundColor: PRIORITY_DOT[t.priority],
                                }}
                                title={`${t.priority} priority`}
                              />
                              {t.id}
                            </span>
                            <span
                              className="rounded px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                              style={{
                                color: st.color,
                                backgroundColor: st.bg,
                                border: `1px solid ${st.border}`,
                              }}
                            >
                              {t.status}
                            </span>
                          </div>

                          <p className="mt-2 line-clamp-1 text-sm font-semibold text-[#F5F7FA]">
                            {t.subject}
                          </p>

                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="inline-flex min-w-0 items-center gap-1.5">
                              <McAvatar
                                username={t.ign}
                                customAvatarUrl={t.userAvatarUrl}
                                size={18}
                              />
                              <span className="truncate text-slate-300">
                                {t.ign}
                              </span>
                              <span className="truncate">• {t.category}</span>
                            </span>
                            <span className="shrink-0 font-mono-tech">
                              {timeAgo(t.updatedAt)}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Pane: Conversation View (Detail view on < lg when mobileShowDetail, always visible on lg+) */}
            <div
              className={`min-h-[500px] flex-col lg:col-span-8 lg:flex ${
                mobileShowDetail ? "flex" : "hidden"
              }`}
            >
              <AnimatePresence mode="wait">
                {activeTicket ? (
                  <motion.div
                    key={activeTicket.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: AAA_EASE }}
                    className="flex h-full flex-1 flex-col"
                  >
                    {/* Mobile Back to Tickets Bar */}
                    <div className="border-b border-white/[0.08] bg-[#05070D] px-4 py-2.5 lg:hidden">
                      <button
                        type="button"
                        onClick={() => setMobileShowDetail(false)}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-[#00D2FF] active:scale-95"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to Tickets ({filteredTickets.length})</span>
                      </button>
                    </div>

                    {/* Ticket Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] bg-[#060911] p-4 sm:p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tech text-xs font-semibold text-[#00D2FF]">
                            {activeTicket.id}
                          </span>
                          <span
                            className="rounded px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                            style={{
                              color: STATUS_STYLE[activeTicket.status].color,
                              backgroundColor:
                                STATUS_STYLE[activeTicket.status].bg,
                              border: `1px solid ${STATUS_STYLE[activeTicket.status].border}`,
                            }}
                          >
                            {activeTicket.status}
                          </span>
                          <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10px] text-slate-400">
                            {activeTicket.category}
                          </span>
                          <span className="font-mono-tech text-[10px] text-slate-400">
                            {activeTicket.priority} Priority
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-bold text-[#F5F7FA]">
                          {activeTicket.subject}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 font-mono-tech text-xs text-slate-400">
                          <span>IGN: {activeTicket.ign}</span>
                          <span>•</span>
                          <span>Discord: {activeTicket.discord}</span>
                          {activeTicket.evidenceUrl && (
                            <>
                              <span>•</span>
                              <a
                                href={activeTicket.evidenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#00D2FF] hover:underline"
                              >
                                <Link2 className="h-3 w-3" /> Evidence
                              </a>
                            </>
                          )}
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleToggleStatus(activeTicket)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-300"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {activeTicket.status === "Resolved"
                            ? "Reopen Ticket"
                            : "Mark Resolved"}
                        </span>
                      </motion.button>
                    </div>

                    {/* Animated Message Timeline */}
                    <div className="max-h-[420px] flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-6">
                      <AnimatePresence initial={false}>
                        {activeTicket.messages.map((m) => {
                          const isStaff = m.role === "Staff";
                          return (
                            <motion.div
                              key={m.id}
                              initial={{ opacity: 0, y: 12, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 360,
                                damping: 28,
                              }}
                              className={`flex items-start gap-3 rounded-xl border p-3.5 sm:gap-3.5 sm:p-4 ${
                                isStaff
                                  ? "border-[#00D2FF]/25 bg-[#00D2FF]/[0.04]"
                                  : "border-white/[0.07] bg-[#05070D]/60"
                              }`}
                            >
                              <McAvatar
                                username={m.sender}
                                customAvatarUrl={m.senderAvatarUrl}
                                size={34}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-[#F5F7FA]">
                                      {m.sender}
                                    </span>
                                    {isStaff ? (
                                      <RankBadge rank={m.rank ?? "Helper"} />
                                    ) : (
                                      <span className="font-mono-tech text-[10px] text-slate-500">
                                        Author
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono-tech text-[11px] text-slate-500">
                                    {timeAgo(m.createdAt)}
                                  </span>
                                </div>
                                <div className="mt-2">
                                  <MarkdownRenderer
                                    content={m.content}
                                    className="text-sm"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Sticky Live Reply Composer */}
                    <form
                      onSubmit={handleSendReply}
                      className="flex items-center gap-2 border-t border-white/[0.08] bg-[#060911] p-3.5 sm:gap-2.5 sm:p-4"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Reply to ${activeTicket.id}...`}
                        className="min-h-[44px] flex-1 rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
                      />
                      <MagneticButton>
                        <button
                          type="submit"
                          disabled={sending}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#F5F7FA] px-4 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Send</span>
                        </button>
                      </MagneticButton>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center text-sm text-slate-500"
                  >
                    <p>
                      Select a ticket from the list or open a new support
                      request.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 lg:hidden"
                    >
                      Back to Ticket List
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* ====================================================================
          SEARCHABLE KNOWLEDGE BASE / FAQ WITH GLIDING TABS
      ==================================================================== */}
      <section className="mt-20 border-t border-white/[0.08] pt-14">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Knowledge Base
              </p>
              <h2 className="display-heading mt-2 text-3xl font-bold text-[#F5F7FA]">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Search help articles..."
                className="min-h-[44px] w-full rounded-xl border border-white/[0.09] bg-[#090C16] py-2.5 pl-10 pr-4 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF]/65 sm:text-sm"
              />
            </div>
          </div>

          <div className="no-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090C16]/85 p-1 sm:inline-flex">
            {FAQ_TABS.map((tab) => {
              const active = faqTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFaqTab(tab)}
                  className={`relative min-h-[36px] shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "text-[#F5F7FA]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faq-tab-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg border border-white/15 bg-white/[0.09]"
                    />
                  )}
                  {tab}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <div className="mt-5 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090C16]/85">
          {filteredFaqs.map((faq) => {
            const open = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(open ? "" : faq.id)}
                  className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.025] sm:px-6"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10px] text-slate-400">
                      {faq.category}
                    </span>
                    <span className="font-display text-sm font-semibold text-[#F5F7FA] sm:text-base">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      open ? "rotate-180 text-[#00D2FF]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: AAA_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-slate-400 sm:px-6">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          DIRECT SUPPORT CHANNELS BAND
      ==================================================================== */}
      <ScrollReveal className="mt-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SpotlightCard accent="#5865F2" className="p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  Fastest Live Response
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F5F7FA]">
                  Official Discord Support Desk
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Open a live staff ticket directly inside discord.gg/
                  {siteConfig.discordInviteCode}.
                </p>
              </div>
              <a
                href={siteConfig.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6975F5]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Open Discord</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </SpotlightCard>

          <SpotlightCard accent="#00D2FF" className="p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  Billing & Business Inquiries
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F5F7FA]">
                  {siteConfig.contactEmail}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Include your Minecraft IGN and store transaction receipt ID.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#00D2FF]/50 hover:text-white"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#00D2FF]" />
                  )}
                  <span>{copiedEmail ? "Copied" : "Copy"}</span>
                </button>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3.5 py-2.5 text-xs font-semibold text-[#00D2FF] transition hover:bg-[#00D2FF]/20"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </ScrollReveal>

      {/* ====================================================================
          NEW TICKET DRAWER (BOTTOM-SHEET ON MOBILE, SLIDE-OVER ON DESKTOP)
      ==================================================================== */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[95] flex items-end justify-end bg-black/80 backdrop-blur-sm sm:items-stretch"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 32, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/[0.12] bg-[#090C16] pb-[env(safe-area-inset-bottom)] shadow-2xl sm:h-full sm:max-h-none sm:max-w-lg sm:rounded-none sm:border-l sm:border-t-0"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#00D2FF]">
                    {createdReceipt ? "Ticket Logged" : "Krypton Helpdesk"}
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold text-[#F5F7FA]">
                    {createdReceipt
                      ? `Receipt ${createdReceipt.id}`
                      : "Open Support Ticket"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white"
                  aria-label="Close ticket drawer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {createdReceipt ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-1 flex-col items-center justify-center p-6 text-center sm:p-8"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.18, 1] }}
                    transition={{ duration: 0.45 }}
                    className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-400/15 text-emerald-400"
                  >
                    <CheckCircle2 className="h-8 w-8" />
                  </motion.div>

                  <span className="mt-4 rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3.5 py-1 font-mono-tech text-xs font-bold text-[#00D2FF]">
                    Ticket Created • {createdReceipt.id}
                  </span>

                  <h3 className="mt-3 font-display text-xl font-bold text-[#F5F7FA]">
                    {createdReceipt.subject}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
                    Logged under{" "}
                    <strong className="text-slate-200">
                      {createdReceipt.category}
                    </strong>{" "}
                    ({createdReceipt.priority} Priority) for{" "}
                    <span className="font-mono-tech text-slate-200">
                      {createdReceipt.ign}
                    </span>
                    . Staff have been notified and your live thread is ready.
                  </p>

                  <div className="mt-6 w-full space-y-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToCreatedTicket(createdReceipt)}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-3 font-display text-xs font-bold text-[#05070D] transition hover:bg-white"
                    >
                      <span>Jump to Ticket Conversation</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setCreatedReceipt(null);
                      }}
                      className="min-h-[42px] w-full rounded-xl border border-white/10 text-xs font-medium text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleCreateTicket}
                  className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6"
                >
                  {user && (
                    <div className="flex items-center gap-3 rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.05] px-3.5 py-2.5 text-xs">
                      <McAvatar
                        username={ign || user.minecraftIgn || user.displayName}
                        customAvatarUrl={user.avatarUrl}
                        size={32}
                      />
                      <div>
                        <p className="font-semibold text-[#F5F7FA]">
                          Linked to @{user.username}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Track this request anytime in &ldquo;My Tickets&rdquo;.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as TicketCategory)
                        }
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      >
                        {TRIAGE_TILES.map((t) => (
                          <option key={t.category} value={t.category}>
                            {t.category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Priority *
                      </label>
                      <select
                        value={priority}
                        onChange={(e) =>
                          setPriority(e.target.value as TicketPriority)
                        }
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      >
                        {PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-300">
                          Minecraft IGN *
                        </label>
                        {ign.trim().length > 0 && ignCheck.valid && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <McAvatar username={ign || "Steve"} size={36} />
                        <input
                          type="text"
                          required
                          value={ign}
                          onBlur={() =>
                            setTouched((p) => ({ ...p, ign: true }))
                          }
                          onChange={(e) => setIgn(e.target.value)}
                          placeholder="e.g. ZXP_GAMING"
                          className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                        />
                      </div>
                      {touched.ign && !ignCheck.valid && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          <span>{ignCheck.error}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-300">
                          Discord Username *
                        </label>
                        {discord.trim().length > 0 && discordCheck.valid && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        value={discord}
                        onBlur={() =>
                          setTouched((p) => ({ ...p, discord: true }))
                        }
                        onChange={(e) => setDiscord(e.target.value)}
                        placeholder="e.g. zxp_player"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                      {touched.discord && !discordCheck.valid && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          <span>{discordCheck.error}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Subject *
                      </label>
                      {subject.trim().length > 0 && (
                        <span
                          className={`font-mono-tech text-[10px] ${
                            subjectCheck.valid
                              ? "text-emerald-400"
                              : "text-slate-500"
                          }`}
                        >
                          {subjectCheck.valid ? "✓ Valid" : "10+ chars, 3+ words"}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={subject}
                      onBlur={() =>
                        setTouched((p) => ({ ...p, subject: true }))
                      }
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of your issue (e.g. Missing MVP Rank on Survival)"
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                    {touched.subject && !subjectCheck.valid && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{subjectCheck.error}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Detailed Description *
                      </label>
                      <span
                        className={`font-mono-tech text-[10px] ${
                          descCheck.valid
                            ? "text-emerald-400"
                            : "text-slate-500"
                        }`}
                      >
                        {descCheck.charCount}/30 chars • {descCheck.wordCount}/6
                        words
                      </span>
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={description}
                      onBlur={() =>
                        setTouched((p) => ({ ...p, description: true }))
                      }
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain clearly what happened, which realm you were on, and any transaction IDs or timestamps..."
                      className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                    {touched.description && !descCheck.valid && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{descCheck.error}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Screenshot / Video Evidence Link (Optional, https://)
                      </label>
                      {evidenceUrl.trim().length > 0 && evidenceCheck.valid && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                    </div>
                    <input
                      type="url"
                      value={evidenceUrl}
                      onBlur={() =>
                        setTouched((p) => ({ ...p, evidenceUrl: true }))
                      }
                      onChange={(e) => setEvidenceUrl(e.target.value)}
                      placeholder="https://youtu.be/... or https://imgur.com/..."
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                    {touched.evidenceUrl && !evidenceCheck.valid && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{evidenceCheck.error}</span>
                      </p>
                    )}
                  </div>

                  <div className="border-t border-white/[0.08] pt-4">
                    <button
                      type="submit"
                      disabled={creating}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-3 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {creating ? "Creating Ticket..." : "Submit Support Ticket"}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
