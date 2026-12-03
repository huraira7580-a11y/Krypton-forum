"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ChevronRight,
  Eye,
  LogIn,
  MessageSquare,
  Pin,
  Quote,
  Send,
  Share2,
  ThumbsUp,
} from "lucide-react";
import type { ForumReply, ForumThread, RankId } from "@/types/krypton";
import { formatShortDate, getCategoryAccent, timeAgo } from "@/lib/format";
import { isMeaningfulText, validateMinecraftIgn } from "@/lib/validation";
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
} from "@/components/motion/MotionPrimitives";

export function ThreadDetailClient({
  initialThread,
}: {
  initialThread: ForumThread;
}) {
  const { showToast } = useToast();
  const { user } = useAuth();
  const replyInputRef = useRef<HTMLTextAreaElement | null>(null);
  const repliesEndRef = useRef<HTMLDivElement | null>(null);

  const [thread, setThread] = useState<ForumThread>(initialThread);
  const [upvoted, setUpvoted] = useState(false);
  const [replyUpvotes, setReplyUpvotes] = useState<Record<string, boolean>>({});
  const [highlightedReplyId, setHighlightedReplyId] = useState<string | null>(
    null
  );

  // Reply Composer
  const [ign, setIgn] = useState("");
  const [rank, setRank] = useState<RankId>("Member");
  const [content, setContent] = useState("");
  const [attemptedReply, setAttemptedReply] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (user) {
      setIgn(user.minecraftIgn || user.displayName);
    }
  }, [user]);

  const catAccent = getCategoryAccent(thread.category);
  const authorSlug = (thread.authorUsername || thread.author)
    .trim()
    .toLowerCase();

  const handleUpvoteThread = async () => {
    const delta = upvoted ? -1 : 1;
    setUpvoted(!upvoted);
    setThread((prev) => ({
      ...prev,
      upvotes: Math.max(0, prev.upvotes + delta),
    }));
    try {
      const res = await fetch(`/api/forums/${thread.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "upvote", delta }),
      });
      if (res.ok) {
        const data = await res.json();
        setThread(data.thread);
      }
    } catch {
      // Ignore
    }
  };

  const handleUpvoteReply = async (replyId: string) => {
    const already = Boolean(replyUpvotes[replyId]);
    const delta = already ? -1 : 1;
    setReplyUpvotes((prev) => ({ ...prev, [replyId]: !already }));
    try {
      const res = await fetch(`/api/forums/${thread.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "upvoteReply", replyId, delta }),
      });
      if (res.ok) {
        const data = await res.json();
        setThread(data.thread);
      }
    } catch {
      // Ignore
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast("Link copied to clipboard", {
        description: "Share this discussion anywhere.",
        kind: "info",
      });
    }
  };

  const handleQuoteReply = (author: string, text: string) => {
    const snippet = text.split("\n")[0].slice(0, 140);
    const quoteBlock = `> **${author}** wrote: ${snippet}\n\n`;
    setContent((prev) => (prev ? `${prev}\n${quoteBlock}` : quoteBlock));
    replyInputRef.current?.focus();
    replyInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const ignCheck = user ? { valid: true } : validateMinecraftIgn(ign);
  const replyCheck = isMeaningfulText(content, 5, 2, "Reply");

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedReply(true);

    if (!ignCheck.valid) {
      showToast("Invalid Minecraft IGN", {
        description: ignCheck.error,
        kind: "error",
      });
      return;
    }
    if (!replyCheck.valid) {
      showToast("Reply needs improvement", {
        description: replyCheck.error,
        kind: "error",
      });
      return;
    }

    setPosting(true);
    try {
      const res = await fetch(`/api/forums/${thread.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: user ? user.minecraftIgn || user.displayName : ign.trim(),
          rank,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post reply");
      if (data.thread) setThread(data.thread);
      if (data.reply) {
        const createdReply = data.reply as ForumReply;
        setHighlightedReplyId(createdReply.id);
        setTimeout(() => setHighlightedReplyId(null), 2600);
      }
      setContent("");
      setAttemptedReply(false);
      showToast("Reply posted", { kind: "success" });
      setTimeout(() => {
        repliesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } catch (err) {
      showToast("Reply failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setPosting(false);
    }
  };

  return (
    <PageTransition className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:mb-6">
        <Link href="/forums" className="transition hover:text-[#F5F7FA]">
          Forums
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span style={{ color: catAccent }}>{thread.category}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-slate-300">{thread.title}</span>
      </nav>

      {/* Main Discussion Card: Compact Horizontal Author Strip on Mobile, 3D Skin Sidebar on Desktop */}
      <ScrollReveal>
        <SpotlightCard
          accent={catAccent}
          lift={false}
          className="overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="flex flex-row items-center justify-between gap-3 border-b border-white/[0.07] bg-[#060911] p-4 sm:p-6 md:col-span-3 md:flex-col md:justify-start md:border-b-0 md:border-r md:text-center">
              <Link
                href={`/profile/${encodeURIComponent(authorSlug)}`}
                className="group flex items-center gap-3 md:flex-col"
              >
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="hidden will-change-transform md:block"
                >
                  {thread.authorAvatarUrl ? (
                    <McAvatar
                      username={thread.author}
                      customAvatarUrl={thread.authorAvatarUrl}
                      size={72}
                      className="rounded-2xl"
                    />
                  ) : (
                    <McAvatar
                      username={thread.author}
                      variant="body"
                      size={74}
                    />
                  )}
                </motion.div>
                <div className="md:hidden">
                  <McAvatar
                    username={thread.author}
                    customAvatarUrl={thread.authorAvatarUrl}
                    size={42}
                  />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#F5F7FA] transition group-hover:text-[#00D2FF] sm:text-base">
                    {thread.author}
                  </p>
                  <div className="mt-1 flex md:justify-center">
                    <RankBadge rank={thread.rank} size="sm" />
                  </div>
                </div>
              </Link>

              <div className="text-right font-mono-tech text-[11px] text-slate-500 md:mt-5 md:w-full md:border-t md:border-white/[0.06] md:pt-4 md:text-center">
                <p>Posted {formatShortDate(thread.createdAt)}</p>
                <p className="mt-1 inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {thread.views} views
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-8 md:col-span-9">
              <div className="flex flex-wrap items-center gap-2">
                {thread.pinned && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#00D2FF]/12 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#00D2FF]">
                    <Pin className="h-3 w-3" /> Pinned
                  </span>
                )}
                <span
                  className="inline-flex items-center gap-1.5 font-mono-tech text-xs"
                  style={{ color: catAccent }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: catAccent }}
                  />
                  {thread.category}
                </span>
                {thread.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10px] text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <h1 className="display-heading mt-3 text-2xl font-bold leading-tight text-[#F5F7FA] sm:text-3xl">
                {thread.title}
              </h1>

              <div className="mt-6 border-t border-white/[0.07] pt-6">
                <MarkdownRenderer content={thread.content} />
              </div>

              {/* Thread Actions */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.07] pt-5">
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    animate={upvoted ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                    onClick={handleUpvoteThread}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 font-mono-tech text-xs font-semibold transition ${
                      upvoted
                        ? "border-[#00D2FF]/55 bg-[#00D2FF]/15 text-[#00D2FF]"
                        : "border-white/[0.1] bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>Upvote ({thread.upvotes})</span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={() =>
                      handleQuoteReply(thread.author, thread.content)
                    }
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
                  >
                    <Quote className="h-3.5 w-3.5" />
                    <span>Quote</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </ScrollReveal>

      {/* Replies List */}
      <section className="mt-9">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#00D2FF]" />
          <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
            Replies ({thread.replies.length})
          </h2>
        </div>

        <div className="space-y-3">
          {thread.replies.length === 0 ? (
            <div className="rounded-xl border border-white/[0.07] bg-[#090C16]/70 p-6 text-center text-sm text-slate-400">
              No replies yet. Be the first to respond below.
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {thread.replies.map((reply, idx) => {
                const liked = Boolean(replyUpvotes[reply.id]);
                const isNew = highlightedReplyId === reply.id;
                const replySlug = (reply.authorUsername || reply.author)
                  .trim()
                  .toLowerCase();

                return (
                  <motion.div
                    key={reply.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.34,
                      delay: Math.min(idx * 0.04, 0.2),
                      ease: AAA_EASE,
                    }}
                  >
                    <SpotlightCard
                      accent="#00D2FF"
                      lift={false}
                      className={`p-4 transition-all duration-500 sm:p-5 ${
                        isNew
                          ? "border-[#00D2FF]/60 shadow-[0_0_30px_rgba(0,210,255,0.2)]"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/profile/${encodeURIComponent(replySlug)}`}
                          className="group flex items-center gap-3"
                        >
                          <McAvatar
                            username={reply.author}
                            customAvatarUrl={reply.authorAvatarUrl}
                            size={36}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#F5F7FA] transition group-hover:text-[#00D2FF]">
                                {reply.author}
                              </span>
                              <RankBadge rank={reply.rank} />
                            </div>
                            <p className="font-mono-tech text-[11px] text-slate-500">
                              {timeAgo(reply.createdAt)}
                            </p>
                          </div>
                        </Link>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuoteReply(reply.author, reply.content)
                            }
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/[0.08] px-2.5 py-1 text-[11px] text-slate-400 transition hover:border-white/20 hover:text-white"
                          >
                            <Quote className="h-3 w-3" />
                            <span className="hidden sm:inline">Quote</span>
                          </button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleUpvoteReply(reply.id)}
                            className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] transition ${
                              liked
                                ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#00D2FF]"
                                : "border-white/[0.08] text-slate-400 hover:border-white/20 hover:text-white"
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" />
                            <span>{reply.upvotes}</span>
                          </motion.button>
                        </div>
                      </div>

                      <div className="mt-4 pl-0 sm:pl-12">
                        <MarkdownRenderer content={reply.content} />
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          <div ref={repliesEndRef} />
        </div>

        {/* Live Reply Composer */}
        <ScrollReveal className="mt-6">
          <form
            onSubmit={handlePostReply}
            className="rounded-2xl border border-white/[0.09] bg-[#090C16]/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F5F7FA]">
                Add a Reply
              </h3>
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D2FF] hover:underline"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In to Post with Profile</span>
                </Link>
              )}
            </div>

            {user ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.05] px-3.5 py-2.5">
                <McAvatar
                  username={user.minecraftIgn || user.displayName}
                  customAvatarUrl={user.avatarUrl}
                  size={34}
                />
                <div className="text-xs">
                  <p className="font-semibold text-[#F5F7FA]">
                    Replying as{" "}
                    <span className="text-[#00D2FF]">
                      {user.minecraftIgn || user.displayName}
                    </span>
                  </p>
                  <p className="font-mono-tech text-[11px] text-slate-400">
                    @{user.username}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Minecraft IGN *
                  </label>
                  <div className="flex items-center gap-2.5">
                    <McAvatar username={ign || "Steve"} size={36} />
                    <input
                      type="text"
                      required
                      value={ign}
                      onChange={(e) => setIgn(e.target.value)}
                      placeholder="Enter your Minecraft IGN..."
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                  </div>
                  {attemptedReply && !ignCheck.valid && (
                    <p className="mt-1 text-[11px] text-rose-400">
                      {ignCheck.error}
                    </p>
                  )}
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
            )}

            <div className="mt-4">
              <textarea
                ref={replyInputRef}
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your reply (supports **bold**, `code`, > quotes)..."
                className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
              />
              {attemptedReply && !replyCheck.valid && (
                <p className="mt-1.5 flex items-center gap-1 text-[11px] text-rose-400">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{replyCheck.error}</span>
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <MagneticButton>
                <button
                  type="submit"
                  disabled={posting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{posting ? "Posting..." : "Post Reply"}</span>
                </button>
              </MagneticButton>
            </div>
          </form>
        </ScrollReveal>
      </section>
    </PageTransition>
  );
}
