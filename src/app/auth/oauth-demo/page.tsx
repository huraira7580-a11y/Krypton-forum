"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import type { SafeUser } from "@/types/krypton";
import {
  MagneticButton,
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

function OAuthDemoInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const rawProvider = searchParams.get("provider");
  const provider = rawProvider === "github" ? "github" : "google";
  const providerTitle = provider === "github" ? "GitHub" : "Google";

  const [displayName, setDisplayName] = useState(
    provider === "github" ? "KryptonBuilder" : "KryptonExplorer"
  );
  const [email, setEmail] = useState(
    provider === "github"
      ? "builder@users.noreply.github.com"
      : "explorer@gmail.com"
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDisplayName(
      provider === "github" ? "KryptonBuilder" : "KryptonExplorer"
    );
    setEmail(
      provider === "github"
        ? "builder@users.noreply.github.com"
        : "explorer@gmail.com"
    );
  }, [provider]);

  const handleAuthorize = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/oauth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          displayName: displayName.trim(),
          email: email.trim().toLowerCase(),
        }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "OAuth authorization failed.");
        return;
      }

      setUser(data.user);
      showToast(`Connected via ${providerTitle}`, {
        description: `Signed in as ${data.user.displayName} (@${data.user.username}).`,
        kind: "success",
      });
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Could not complete OAuth handshake. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-lg flex-col justify-center px-4 py-10 sm:px-6">
      <SpotlightCard
        accent={provider === "github" ? "#8B5CF6" : "#00D2FF"}
        lift={false}
        className="overflow-hidden p-6 shadow-[0_28px_90px_rgba(0,0,0,0.8)] sm:p-8"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
          <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-300">
            Local OAuth Sandbox
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center text-center">
          <BrandLogo size={48} />
          <h1 className="display-heading mt-3 text-2xl font-bold text-[#F5F7FA]">
            Continue with {providerTitle}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
            Authorize <strong className="text-[#F5F7FA]">Krypton Network</strong>{" "}
            to access your {providerTitle} display name and verified email
            address.
          </p>
        </div>

        <form onSubmit={handleAuthorize} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              {providerTitle} Display Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Verified {providerTitle} Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
            />
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#05070D]/80 p-3.5 text-xs text-slate-400">
            <p className="flex items-center gap-2 font-medium text-slate-200">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Scopes requested:</span>
            </p>
            <ul className="mt-2 space-y-1 pl-6 text-[11px]">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-[#00D2FF]" /> Read basic
                profile identity
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-[#00D2FF]" /> Link or
                create Krypton Network session cookie
              </li>
            </ul>
          </div>

          <MagneticButton className="w-full">
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-3 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white disabled:opacity-50"
            >
              <span>
                {loading
                  ? "Authorizing..."
                  : `Authorize ${providerTitle} & Sign In`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </MagneticButton>
        </form>

        {/* Developer Production OAuth Note */}
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 font-mono-tech text-[11px] leading-relaxed text-slate-400">
          <p className="flex items-center gap-1.5 text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-[#00D2FF]" />
            <span>Production OAuth Ready</span>
          </p>
          <p className="mt-1 text-[10.5px] text-slate-500">
            Add{" "}
            <code className="text-slate-300">
              {provider === "github"
                ? "GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET"
                : "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET"}
            </code>{" "}
            to <code className="text-slate-300">.env.local</code> to switch from
            the local simulator to live {providerTitle} OAuth 2.0 redirects.
          </p>
        </div>
      </SpotlightCard>
    </PageTransition>
  );
}

export default function OAuthDemoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4">
          <div className="skeleton-bar h-72 w-full rounded-2xl" />
        </div>
      }
    >
      <OAuthDemoInner />
    </Suspense>
  );
}
