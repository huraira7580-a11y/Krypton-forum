"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Megaphone, X } from "lucide-react";
import type { SiteBroadcast } from "@/types/krypton";

export function BroadcastBanner() {
  const [broadcast, setBroadcast] = useState<SiteBroadcast | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);

  const loadBroadcast = useCallback(async () => {
    try {
      const res = await fetch("/api/staff/broadcast", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { broadcast: SiteBroadcast | null };
        setBroadcast(data.broadcast ?? null);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    loadBroadcast();
    const onUpdate = () => loadBroadcast();
    window.addEventListener("krypton-broadcast-updated", onUpdate);
    return () => {
      window.removeEventListener("krypton-broadcast-updated", onUpdate);
    };
  }, [loadBroadcast]);

  const visible = Boolean(broadcast && broadcast.id !== dismissedId);

  return (
    <AnimatePresence>
      {visible && broadcast && (
        <motion.div
          key={broadcast.id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="relative z-[60] overflow-hidden border-b border-[#00D2FF]/25 bg-gradient-to-r from-[#071526] via-[#120A26] to-[#1D0B24]"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center sm:justify-start sm:text-left">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#00D2FF]/45 bg-[#00D2FF]/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#00D2FF]">
                <Megaphone className="h-3 w-3" />
                {broadcast.badge || "Announcement"}
              </span>

              <span className="font-medium text-[#F5F7FA]">
                {broadcast.message}
              </span>

              {broadcast.linkUrl &&
                (broadcast.linkUrl.startsWith("/") ? (
                  <Link
                    href={broadcast.linkUrl}
                    className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#E83BF5] underline-offset-4 hover:underline"
                  >
                    <span>{broadcast.linkLabel || "Learn more"}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ) : (
                  <a
                    href={broadcast.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#E83BF5] underline-offset-4 hover:underline"
                  >
                    <span>{broadcast.linkLabel || "Learn more"}</span>
                    <ArrowRight className="h-3 w-3" />
                  </a>
                ))}
            </div>

            <button
              type="button"
              onClick={() => setDismissedId(broadcast.id)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss announcement"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
