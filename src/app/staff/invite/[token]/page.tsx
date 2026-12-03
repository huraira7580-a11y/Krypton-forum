"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import type { SafeUser } from "@/types/krypton";
import {
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

interface InviteInfo {
  id: string;
  email: string;
  staffTitle: string;
  invitedBy: string;
  status: "Pending" | "Accepted" | "Revoked";
  expiresAt: string;
  expired: boolean;
}

export default function StaffInviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const router = useRouter();
  const { user, loading: authLoading, setUser, logout } = useAuth();
  const { showToast } = useToast();

  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingInvite, setLoadingInvite] = useState(true);

  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [minecraftIgn, setMinecraftIgn] = useState("");
  const [password, setPassword] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          `/api/staff/invites/accept?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.invite) {
          setLoadError(data.error || "Invite link is invalid.");
        } else {
          setInvite(data.invite);
        }
      } catch {
        if (active) setLoadError("Could not validate invite link.");
      } finally {
        if (active) setLoadingInvite(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAcceptExisting = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/staff/invites/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, mode: "existing_session" }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setSubmitError(data.error || "Could not accept invite.");
        return;
      }
      setUser(data.user);
      showToast("Staff access unlocked!", {
        description: `Welcome to the Krypton Staff team (${invite?.staffTitle}).`,
        kind: "success",
      });
      router.push("/staff");
      router.refresh();
    } catch {
      setSubmitError("Network error while accepting invite.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthAndAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/staff/invites/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          mode: authMode,
          username: username.trim(),
          minecraftIgn: minecraftIgn.trim(),
          password,
        }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setSubmitError(data.error || "Could not complete staff onboarding.");
        return;
      }
      setUser(data.user);
      showToast("Staff access unlocked!", {
        description: `Signed in and upgraded to ${invite?.staffTitle}.`,
        kind: "success",
      });
      router.push("/staff");
      router.refresh();
    } catch {
      setSubmitError("Network error while completing invite.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInvite || authLoading) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center px-4">
        <div className="skeleton-bar h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (loadError || !invite || invite.status !== "Pending" || invite.expired) {
    const reason =
      loadError ||
      (invite?.expired
        ? "This staff invitation link has expired."
        : `This staff invitation has already been ${invite?.status.toLowerCase()}.`);

    return (
      <PageTransition className="mx-auto flex min-h-[65vh] max-w-md flex-col justify-center px-4 py-12">
        <SpotlightCard accent="#FB7185" lift={false} className="p-7 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="display-heading mt-4 text-xl font-bold text-[#F5F7FA]">
            Invite Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-400">{reason}</p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5F7FA] px-5 text-xs font-bold text-[#05070D]"
          >
            Return Home
          </Link>
        </SpotlightCard>
      </PageTransition>
    );
  }

  const emailMatches =
    user && user.email.toLowerCase() === invite.email.toLowerCase();

  return (
    <PageTransition className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-md flex-col justify-center px-4 py-10">
      <SpotlightCard accent="#00D2FF" lift={false} className="p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size={50} />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3 py-1 font-mono-tech text-[10.5px] font-bold uppercase text-[#00D2FF]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Official Staff Invitation
          </span>
          <h1 className="display-heading mt-3 text-2xl font-bold text-[#F5F7FA]">
            Join as {invite.staffTitle}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
            <strong className="text-[#F5F7FA]">{invite.invitedBy}</strong>{" "}
            invited{" "}
            <span className="font-mono-tech text-[#00D2FF]">
              {invite.email}
            </span>{" "}
            to unlock the Krypton Staff Command Center.
          </p>
        </div>

        {submitError && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{submitError}</span>
          </div>
        )}

        {emailMatches ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-xs text-emerald-200">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Signed in as {user.displayName} ({user.email})
              </p>
              <p className="mt-1 text-emerald-200/80">
                Your email matches this invitation. Click below to unlock your
                Staff Panel immediately.
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleAcceptExisting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
            >
              <span>
                {submitting
                  ? "Activating..."
                  : "Accept & Unlock Staff Access"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : user ? (
          <div className="mt-6 space-y-4 text-center">
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-200">
              You are currently signed in as <strong>{user.email}</strong>, but
              this invite is locked to <strong>{invite.email}</strong>.
            </div>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-[#F5F7FA] hover:bg-white/[0.1]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out & Continue with {invite.email}</span>
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#05070D] p-1 text-xs">
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`min-h-[38px] rounded-lg font-semibold transition ${
                  authMode === "register"
                    ? "bg-white/10 text-white"
                    : "text-slate-400"
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`min-h-[38px] rounded-lg font-semibold transition ${
                  authMode === "login"
                    ? "bg-white/10 text-white"
                    : "text-slate-400"
                }`}
              >
                Existing Account
              </button>
            </div>

            <form onSubmit={handleAuthAndAccept} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Invited Email (Locked)
                </label>
                <input
                  type="email"
                  readOnly
                  value={invite.email}
                  className="min-h-[44px] w-full cursor-not-allowed rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 font-mono-tech text-base text-slate-300 sm:text-sm"
                />
              </div>

              {authMode === "register" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Username *
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Choose staff username"
                        className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2 pl-10 pr-3.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Minecraft IGN (Optional)
                    </label>
                    <input
                      type="text"
                      value={minecraftIgn}
                      onChange={(e) => setMinecraftIgn(e.target.value)}
                      placeholder="Your in-game username"
                      className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {authMode === "register"
                    ? "Create Password (8+ chars) *"
                    : "Account Password *"}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2 pl-10 pr-3.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? "Unlocking Staff Access..."
                    : authMode === "register"
                    ? "Create Account & Unlock Staff Panel"
                    : "Sign In & Unlock Staff Panel"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </SpotlightCard>
    </PageTransition>
  );
}
