"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Copy, Info, X } from "lucide-react";
import { siteConfig } from "@/config/site";

type ToastKind = "success" | "info" | "error" | "ip";

interface ToastEntry {
  id: string;
  title: string;
  description?: string;
  kind: ToastKind;
}

interface ToastContextValue {
  showToast: (
    title: string,
    opts?: { description?: string; kind?: ToastKind }
  ) => void;
  copyServerIp: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, opts?: { description?: string; kind?: ToastKind }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, title, description: opts?.description, kind: opts?.kind ?? "info" },
      ]);
      setTimeout(() => dismiss(id), 3400);
    },
    [dismiss]
  );

  const copyServerIp = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(siteConfig.serverIp).catch(() => {});
    }
    showToast("Server IP copied", {
      description: `${siteConfig.serverIp} — ${siteConfig.supportedVersions}`,
      kind: "ip",
    });
  }, [showToast]);

  const iconFor: Record<ToastKind, React.ReactNode> = {
    ip: <Copy className="h-4 w-4 text-[#00D2FF]" />,
    success: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    info: <Info className="h-4 w-4 text-violet-400" />,
    error: <AlertCircle className="h-4 w-4 text-rose-400" />,
  };

  return (
    <ToastContext.Provider value={{ showToast, copyServerIp }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-white/[0.12] bg-[#0B0F1D]/95 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
            >
              <div className="mt-0.5 shrink-0">{iconFor[t.kind]}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F5F7FA]">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 font-mono-tech text-xs text-slate-400">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="rounded-md p-1 text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
