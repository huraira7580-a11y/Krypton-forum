"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bold,
  CheckCircle2,
  ChevronDown,
  Code,
  ExternalLink,
  Eye,
  Italic,
  List,
  Lock,
  LogIn,
  MessageSquare,
  Pin,
  Plus,
  Quote,
  Search,
  Send,
  ShieldCheck,
  ThumbsUp,
  Users,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { ForumCategory, ForumThread, RankId } from "@/types/krypton";
import { FORUM_CATEGORIES, getCategoryAccent, timeAgo } from "@/lib/format";
import { isMeaningfulText, validateMinecraftIgn } from "@/lib/validation";
import { McAvatar } from "@/components/McAvatar";
import { RankBadge } from "@/components/RankBadge";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { useToast } from "@/components/ToastProvider";
import { useLiveData } from "@/components/LiveDataProvider";
import { useAuth } from "@/context/AuthContext";
import {
  AAA_EASE,
  AnimatedCounter,
  MagneticButton,
  PageTransition,
  ScrollReveal,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

type SortMode = "latest" | "upvoted" | "discussed" | "pinned";

export function ForumsClient({
  initialThreads,
}: {
  initialThreads: ForumThread[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { discord } = useLiveData();
  const { user } = useAuth();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [threads, setThreads] = useState<ForumThread[]>(initialThreads);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("latest");
  const [upvotedIds, setUpvotedIds] = useState<Record<string, boolean>>({});
  const [upvoteBurst, setUpvoteBurst] = useState<Record<string, number>>({});
  const [hoveredStaff, setHoveredStaff] = useState<string | null>(null);
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);

  // Create Discussion Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [ign, setIgn] = useState("");
  const [category, setCategory] = useState<ForumCategory>("Survival");
  const [title, setTitle] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [body, setBody] = useState("");
  const [rank, setRank] = useState<RankId>("Member");
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill IGN from logged-in user
  useEffect(() => {
    if (user) {
      setIgn(user.minecraftIgn || user.displayName);
    }
  }, [user]);

  // Body scroll lock when modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modalOpen]);

  // Press "/" anywhere outside inputs to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      }
      if (e.key === "Escape" && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: threads.length };
    for (const c of FORUM_CATEGORIES) {
      map[c.name] = threads.filter((t) => t.category === c.name).length;
    }
    return map;
  }, [threads]);

  const visibleThreads = useMemo(() => {
    let list = [...threads];

    if (selectedCategory !== "All") {
      list = list.filter((t) => t.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.content.toLowerCase().includes(q) ||
          t.author.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (sortBy === "pinned") {
      list = list.filter((t) => t.pinned);
    }

    list.sort((a, b) => {
      if (sortBy !== "upvoted" && sortBy !== "discussed") {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
      }
      if (sortBy === "upvoted") return b.upvotes - a.upvotes;
      if (sortBy === "discussed") return b.replies.length - a.replies.length;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return list;
  }, [threads, selectedCategory, searchQuery, sortBy]);

  const handleToggleUpvote = async (
    e: React.MouseEvent,
    threadId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const already = Boolean(upvotedIds[threadId]);
    const delta = already ? -1 : 1;

    setUpvotedIds((prev) => ({ ...prev, [threadId]: !already }));
    if (!already) {
      setUpvoteBurst((prev) => ({
        ...prev,
        [threadId]: (prev[threadId] ?? 0) + 1,
      }));
    }
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, upvotes: Math.max(0, t.upvotes + delta) } : t
      )
    );

    try {
      await fetch(`/api/forums/${threadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "upvote", delta }),
      });
    } catch {
      setUpvotedIds((prev) => ({ ...prev, [threadId]: already }));
    }
  };

  const openAuthorProfile = (
    e: React.MouseEvent,
    authorName: string,
    authorUsername?: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const slug = (authorUsername || authorName).trim().toLowerCase();
    router.push(`/profile/${encodeURIComponent(slug)}`);
  };

  const insertFormat = (prefix: string, suffix = "") => {
    const el = bodyTextareaRef.current;
    if (!el) {
      setBody((prev) => `${prev}${prefix}${suffix}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end) || "text";
    const next =
      body.slice(0, start) + prefix + selected + suffix + body.slice(end);
    setBody(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selected.length
      );
    }, 0);
  };

  const ignValidation = user ? { valid: true } : validateMinecraftIgn(ign);
  const titleValidation = isMeaningfulText(title, 6, 2, "Title");
  const bodyValidation = isMeaningfulText(body, 15, 3, "Discussion body");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (!ignValidation.valid) {
      showToast("Invalid Minecraft IGN", {
        description: ignValidation.error,
        kind: "error",
      });
      return;
    }
    if (!titleValidation.valid) {
      showToast("Title needs improvement", {
        description: titleValidation.error,
        kind: "error",
      });
      return;
    }
    if (!bodyValidation.valid) {
      showToast("Discussion body needs improvement", {
        description: bodyValidation.error,
        kind: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch("/api/forums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          author: user ? user.minecraftIgn || user.displayName : ign.trim(),
          rank,
          tags,
          content: body,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not publish thread");

      const created = data.thread as ForumThread;
      setThreads((prev) => [created, ...prev]);
      setModalOpen(false);
      setAttemptedSubmit(false);
      setTitle("");
      setBody("");
      setTagsRaw("");
      showToast("Discussion published", {
        description: `Opening "${created.title}"`,
        kind: "success",
      });
      router.push(`/forums/${created.id}`);
    } catch (err) {
      showToast("Failed to publish", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const communityInfoContent = (
    <div className="space-y-5">
      {/* Network Leadership with Hover Highlight + Profile Links */}
      <SpotlightCard accent="#00D2FF" lift={false} className="p-5">
        <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          Network Leadership
        </h3>
        <div className="mt-4 space-y-2">
          {siteConfig.staffRoster.map((member) => {
            const isHovered = hoveredStaff === member.ign;
            return (
              <Link
                key={member.ign}
                href={`/profile/${encodeURIComponent(member.ign.toLowerCase())}`}
                onMouseEnter={() => setHoveredStaff(member.ign)}
                onMouseLeave={() => setHoveredStaff(null)}
                className="relative flex min-h-[44px] items-center gap-3 rounded-xl p-1.5 transition hover:bg-white/[0.04]"
              >
                <McAvatar username={member.ign} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-[#F5F7FA]">
                      {member.ign}
                    </span>
                    <RankBadge rank={member.role} />
                  </div>
                  <p className="truncate text-[11px] text-slate-500">
                    {member.focus}
                  </p>
                </div>

                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="pointer-events-none absolute -top-8 left-2 z-20 hidden whitespace-nowrap rounded-md border border-white/15 bg-[#05070D] px-2.5 py-1 font-mono-tech text-[10px] text-slate-200 shadow-lg lg:block"
                    >
                      {member.focus}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </div>
        <Link
          href="/apply"
          className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] py-2 text-xs font-medium text-slate-300 transition hover:border-[#00D2FF]/40 hover:text-white"
        >
          Browse {siteConfig.staffRoles.length} Open Roles
        </Link>
      </SpotlightCard>

      {/* Live Discord Widget with AnimatedCounter */}
      <SpotlightCard accent="#8B5CF6" lift={false} className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Discord Community
          </h3>
          <Users className="h-4 w-4 text-[#8B5CF6]" />
        </div>

        {discord?.live && discord.memberCount !== null ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-white/[0.06] bg-[#05070D] p-3">
              <p className="font-display text-lg font-bold text-[#F5F7FA]">
                <AnimatedCounter value={discord.memberCount} />
              </p>
              <p className="text-[11px] text-slate-500">Total Members</p>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#05070D] p-3">
              <p className="font-display text-lg font-bold text-emerald-400">
                {discord.onlineCount !== null ? (
                  <AnimatedCounter value={discord.onlineCount} />
                ) : (
                  "—"
                )}
              </p>
              <p className="text-[11px] text-slate-500">Online Now</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-400">
            Squad up, enter giveaways, and chat with players in our official
            Discord server.
          </p>
        )}

        <MagneticButton className="mt-4 w-full">
          <a
            href={siteConfig.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#5865F2] py-2.5 text-xs font-semibold text-white transition hover:bg-[#6975F2]"
          >
            <span>Join Discord</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </MagneticButton>
      </SpotlightCard>

      {/* Forum Guidelines */}
      <SpotlightCard accent="#10B981" lift={false} className="p-5">
        <div className="flex items-center gap-2 text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Forum Guidelines
          </h3>
        </div>
        <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-slate-400">
          <li>1. Treat players and staff respectfully at all times.</li>
          <li>2. Post bug & player reports with clear clip evidence.</li>
          <li>
            3. Keep store disputes or ban appeals inside Support Tickets.
          </li>
          <li>4. Zero advertising, spam, or off-site scams.</li>
        </ul>
      </SpotlightCard>
    </div>
  );

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:gap-5 sm:pb-7 md:flex-row md:items-end">
          <div>
            <h1 className="display-heading text-3xl font-bold text-[#F5F7FA] sm:text-4xl">
              Community Forums
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Official updates, Survival & BedWars feedback, Lifesteal clan
              recruitment, and roadmap ideas for {siteConfig.serverIp}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!user && (
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#00D2FF]/45 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5 text-[#00D2FF]" />
                <span>Sign In</span>
              </Link>
            )}
            <MagneticButton className="flex-1 sm:flex-none">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white"
              >
                <Plus className="h-4 w-4" />
                <span>New Discussion</span>
              </button>
            </MagneticButton>
          </div>
        </div>
      </ScrollReveal>

      {/* Command Search + Gliding Sort Bar */}
      <ScrollReveal delay={0.05} className="mt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${
                searchFocused ? "text-[#00D2FF]" : "text-slate-500"
              }`}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search discussions, IGNs, or tags..."
              className={`min-h-[44px] w-full rounded-xl border bg-[#090C16] py-2.5 pl-10 pr-12 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition-all duration-200 sm:text-sm ${
                searchFocused
                  ? "border-[#00D2FF]/65 shadow-[0_0_24px_rgba(0,210,255,0.18)]"
                  : "border-white/[0.09] hover:border-white/20"
              }`}
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-400 sm:inline">
              /
            </kbd>
          </div>

          {/* Gliding Sort Bar */}
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090C16]/85 p-1">
            {(
              [
                { id: "latest", label: "Latest" },
                { id: "upvoted", label: "Most Upvoted" },
                { id: "discussed", label: "Most Discussed" },
                { id: "pinned", label: "Pinned" },
              ] as const
            ).map((s) => {
              const active = sortBy === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id)}
                  className={`relative min-h-[36px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "text-[#F5F7FA]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="forum-sort-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg border border-white/15 bg-white/[0.09]"
                    />
                  )}
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* 3-Zone Responsive Layout */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-7 lg:grid-cols-12 lg:gap-7">
        {/* LEFT RAIL: Horizontal Category Chips on Mobile (< lg), Sticky Sidebar on Desktop */}
        <aside className="lg:col-span-3">
          <div className="relative lg:sticky lg:top-24 lg:space-y-1">
            <p className="mb-2 hidden px-3 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-500 lg:block">
              Categories
            </p>
            <div className="no-scrollbar flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-1 pr-6 lg:flex-col lg:overflow-visible lg:pb-0 lg:pr-0">
              {[
                { name: "All", label: "All Discussions", accent: "#F5F7FA" },
                ...FORUM_CATEGORIES.map((c) => ({
                  name: c.name,
                  label: c.name,
                  accent: c.accent,
                })),
              ].map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`relative flex min-h-[42px] shrink-0 snap-start items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? "text-[#F5F7FA]"
                        : "border border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200 lg:border-transparent lg:bg-transparent"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="forum-cat-active"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 -z-10 rounded-xl border border-white/[0.14] bg-white/[0.08]"
                      />
                    )}
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: cat.accent,
                          boxShadow: active
                            ? `0 0 10px ${cat.accent}`
                            : "none",
                        }}
                      />
                      <span>{cat.label}</span>
                    </span>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      {counts[cat.name] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#05070D] to-transparent lg:hidden"
            />
          </div>
        </aside>

        {/* CENTER FEED: Animated PopLayout Spotlight Thread Cards */}
        <div className="lg:col-span-6">
          {visibleThreads.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/[0.08] bg-[#090C16]/85 p-10 text-center sm:p-12"
            >
              <p className="font-display text-base font-semibold text-[#F5F7FA]">
                No discussions matched your filter
              </p>
              <p className="mt-1.5 text-sm text-slate-400">
                Clear your search query or start a new topic for the community.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#F5F7FA]"
              >
                <Plus className="h-3.5 w-3.5" /> Start Discussion
              </button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {visibleThreads.map((thread) => {
                  const catAccent = getCategoryAccent(thread.category);
                  const upvoted = Boolean(upvotedIds[thread.id]);
                  const burst = upvoteBurst[thread.id] ?? 0;

                  return (
                    <motion.div
                      key={thread.id}
                      layout
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: AAA_EASE }}
                    >
                      <Link href={`/forums/${thread.id}`} className="block">
                        <SpotlightCard
                          accent={catAccent}
                          className="p-4 sm:p-5"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-3 left-0 w-[3px] origin-center scale-y-0 rounded-r-full transition-transform duration-200 group-hover/spot:scale-y-100"
                            style={{
                              backgroundColor: catAccent,
                              boxShadow: `0 0 10px ${catAccent}`,
                            }}
                          />

                          <div className="flex items-start gap-3 sm:gap-4">
                            <button
                              type="button"
                              onClick={(e) =>
                                openAuthorProfile(
                                  e,
                                  thread.author,
                                  thread.authorUsername
                                )
                              }
                              title={`View ${thread.author}'s profile`}
                              className="shrink-0 rounded-lg transition hover:ring-2 hover:ring-[#00D2FF]/60"
                            >
                              <McAvatar
                                username={thread.author}
                                customAvatarUrl={thread.authorAvatarUrl}
                                size={40}
                              />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {thread.pinned && (
                                  <span className="inline-flex items-center gap-1 rounded bg-[#00D2FF]/12 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#00D2FF]">
                                    <Pin className="h-2.5 w-2.5" /> Pinned
                                  </span>
                                )}
                                {thread.official && (
                                  <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-slate-300">
                                    Official
                                  </span>
                                )}
                                {thread.locked && (
                                  <span className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-400">
                                    <Lock className="h-2.5 w-2.5" /> Locked
                                  </span>
                                )}
                                <span
                                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px]"
                                  style={{ color: catAccent }}
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: catAccent }}
                                  />
                                  {thread.category}
                                </span>
                              </div>

                              <h2 className="mt-2 font-display text-base font-semibold leading-snug text-[#F5F7FA] transition-colors group-hover/spot:text-[#00D2FF] sm:text-[17px]">
                                {thread.title}
                              </h2>

                              <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">
                                {thread.content.replace(/[#*`>]/g, "")}
                              </p>

                              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-500">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      openAuthorProfile(
                                        e,
                                        thread.author,
                                        thread.authorUsername
                                      )
                                    }
                                    className="font-medium text-slate-300 transition hover:text-[#00D2FF] hover:underline"
                                  >
                                    {thread.author}
                                  </button>
                                  <RankBadge rank={thread.rank} />
                                  <span>• {timeAgo(thread.updatedAt)}</span>
                                </div>

                                <div className="flex items-center gap-3.5 font-mono-tech text-[11px]">
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <MessageSquare className="h-3.5 w-3.5" />
                                    {thread.replies.length}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-slate-500">
                                    <Eye className="h-3.5 w-3.5" />
                                    {thread.views}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Spring-Animated Upvote Button */}
                            <motion.button
                              type="button"
                              onClick={(e) => handleToggleUpvote(e, thread.id)}
                              whileTap={{ scale: 0.9 }}
                              animate={
                                upvoted
                                  ? { scale: [1, 1.22, 1] }
                                  : { scale: 1 }
                              }
                              transition={{ duration: 0.26 }}
                              className={`relative flex min-h-[48px] min-w-[44px] shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-2 font-mono-tech text-xs transition ${
                                upvoted
                                  ? "border-[#00D2FF]/55 bg-[#00D2FF]/15 text-[#00D2FF] shadow-[0_0_18px_rgba(0,210,255,0.25)]"
                                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                              }`}
                              aria-label="Upvote discussion"
                            >
                              {burst > 0 && (
                                <motion.span
                                  key={burst}
                                  initial={{ opacity: 0.9, scale: 0.85 }}
                                  animate={{ opacity: 0, scale: 1.5 }}
                                  transition={{ duration: 0.45 }}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 rounded-xl border border-[#00D2FF]"
                                />
                              )}
                              <ThumbsUp className="h-3.5 w-3.5" />
                              <span className="mt-1 font-semibold">
                                {thread.upvotes}
                              </span>
                            </motion.button>
                          </div>
                        </SpotlightCard>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Mobile Collapsible Community Info, Leadership & Guidelines (< lg) */}
          <div className="mt-6 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileInfoOpen((v) => !v)}
              className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-white/[0.09] bg-[#090C16]/90 px-4 py-3 text-left text-xs font-semibold text-[#F5F7FA]"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#00D2FF]" />
                <span>Community Info, Leadership & Guidelines</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  mobileInfoOpen ? "rotate-180 text-[#00D2FF]" : ""
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {mobileInfoOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: AAA_EASE }}
                  className="overflow-hidden pt-4"
                >
                  {communityInfoContent}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* DESKTOP RIGHT RAIL (lg+) */}
        <aside className="hidden lg:col-span-3 lg:block">
          {communityInfoContent}
        </aside>
      </div>

      {/* ====================================================================
          NEW DISCUSSION MODAL (BOTTOM-SHEET ON MOBILE, CENTERED ON DESKTOP)
      ==================================================================== */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[90] flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/[0.12] bg-[#090C16] pb-[env(safe-area-inset-bottom)] shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:rounded-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                    New Discussion
                  </h2>
                  <p className="text-xs text-slate-400">
                    Share ideas, guides, or reports with the Krypton community.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/5 hover:text-white"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleCreate}
                className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6"
              >
                {/* Auth Attribution Strip */}
                {user ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.05] p-3">
                    <div className="flex items-center gap-3">
                      <McAvatar
                        username={user.minecraftIgn || user.displayName}
                        customAvatarUrl={user.avatarUrl}
                        size={38}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#F5F7FA]">
                          Posting as{" "}
                          <span className="text-[#00D2FF]">
                            {user.minecraftIgn || user.displayName}
                          </span>
                        </p>
                        <p className="font-mono-tech text-[11px] text-slate-400">
                          @{user.username} • Synced Krypton Profile
                        </p>
                      </div>
                    </div>
                    <div className="w-40">
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as ForumCategory)
                        }
                        className="min-h-[42px] w-full rounded-lg border border-white/[0.12] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-xs"
                      >
                        {FORUM_CATEGORIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5 text-xs text-slate-300">
                      <span>
                        Have a Krypton account? Sign in to auto-sync your custom
                        avatar & rank.
                      </span>
                      <Link
                        href="/login"
                        onClick={() => setModalOpen(false)}
                        className="inline-flex items-center gap-1 font-semibold text-[#00D2FF] hover:underline"
                      >
                        <LogIn className="h-3.5 w-3.5" /> Sign In to Post
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Minecraft IGN *
                        </label>
                        <div className="flex items-center gap-2">
                          <McAvatar username={ign || "Steve"} size={36} />
                          <input
                            type="text"
                            required
                            value={ign}
                            onChange={(e) => setIgn(e.target.value)}
                            placeholder="Your IGN"
                            className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                          />
                        </div>
                        {attemptedSubmit && !ignValidation.valid && (
                          <p className="mt-1 text-[11px] text-rose-400">
                            {ignValidation.error}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) =>
                            setCategory(e.target.value as ForumCategory)
                          }
                          className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                        >
                          {FORUM_CATEGORIES.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Rank Tag
                        </label>
                        <select
                          value={rank}
                          onChange={(e) => setRank(e.target.value as RankId)}
                          className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                        >
                          {(
                            [
                              "Member",
                              "Player",
                              "MVP",
                              "SUPREME",
                              "GOD",
                              "KRYPTON",
                              "Media",
                              "Helper",
                              "Builder",
                              "Designer",
                              "Moderator",
                              "Developer",
                            ] as RankId[]
                          ).map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Discussion Title *
                      </label>
                      {title.trim().length > 0 && (
                        <span
                          className={`inline-flex items-center gap-1 font-mono-tech text-[10px] ${
                            titleValidation.valid
                              ? "text-emerald-400"
                              : "text-amber-300"
                          }`}
                        >
                          {titleValidation.valid ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Valid
                            </>
                          ) : (
                            "6+ chars, 2+ words"
                          )}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Clear, specific topic headline..."
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                    {attemptedSubmit && !titleValidation.valid && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{titleValidation.error}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={tagsRaw}
                      onChange={(e) => setTagsRaw(e.target.value)}
                      placeholder="survival, economy"
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                  </div>
                </div>

                {/* Markdown Editor with Toolbar & Write/Preview Tabs */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#05070D] p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setEditorTab("write")}
                        className={`min-h-[34px] rounded-md px-3 py-1 font-medium transition ${
                          editorTab === "write"
                            ? "bg-white/10 text-[#F5F7FA]"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorTab("preview")}
                        className={`min-h-[34px] rounded-md px-3 py-1 font-medium transition ${
                          editorTab === "preview"
                            ? "bg-white/10 text-[#F5F7FA]"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Preview
                      </button>
                    </div>

                    {editorTab === "write" && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => insertFormat("**", "**")}
                          className="flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-white"
                          title="Bold"
                        >
                          <Bold className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormat("*", "*")}
                          className="flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-white"
                          title="Italic"
                        >
                          <Italic className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormat("`", "`")}
                          className="flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-white"
                          title="Inline code"
                        >
                          <Code className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormat("\n- ")}
                          className="flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-white"
                          title="Bullet list"
                        >
                          <List className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormat("\n> ")}
                          className="flex h-8 w-8 items-center justify-center rounded border border-white/[0.08] bg-[#05070D] text-slate-400 hover:text-white"
                          title="Quote"
                        >
                          <Quote className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {editorTab === "write" ? (
                    <textarea
                      ref={bodyTextareaRef}
                      required
                      rows={5}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Write your post using Markdown (**bold**, `code`, - lists, > quotes)..."
                      className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                  ) : (
                    <div className="min-h-[146px] rounded-xl border border-white/[0.08] bg-[#05070D] p-4">
                      {body.trim() ? (
                        <MarkdownRenderer content={body} />
                      ) : (
                        <p className="text-sm text-slate-500">
                          Nothing to preview yet.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-mono-tech text-slate-500">
                      {bodyValidation.charCount} chars •{" "}
                      {bodyValidation.wordCount} words (min 15 chars, 3 words)
                    </span>
                    {body.trim().length > 0 && bodyValidation.valid && (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Ready
                      </span>
                    )}
                  </div>
                  {attemptedSubmit && !bodyValidation.valid && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span>{bodyValidation.error}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[44px] rounded-xl px-4 py-2 text-xs font-medium text-slate-400 transition hover:text-white"
                  >
                    Cancel
                  </button>
                  <MagneticButton>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {submitting ? "Publishing..." : "Publish Discussion"}
                      </span>
                    </button>
                  </MagneticButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
