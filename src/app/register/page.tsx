"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { McAvatar } from "@/components/McAvatar";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { validateMinecraftIgn } from "@/lib/validation";
import type { SafeUser } from "@/types/krypton";
import {
  AAA_EASE,
  MagneticButton,
  PageTransition,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.26-.97 2.33-2.06 3.05l3.33 2.58c1.94-1.79 3.06-4.43 3.06-7.56 0-.73-.07-1.43-.19-2.1H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.33-2.58c-.92.62-2.1.99-3.44.99-2.64 0-4.88-1.78-5.68-4.18H2.89v2.66A10 10 0 0 0 12 22z"
      />
      <path
        fill="#4A90E2"
        d="M6.32 13.76A6.01 6.01 0 0 1 6 12c0-.61.11-1.21.32-1.76V7.58H2.89A10 10 0 0 0 2 12c0 1.61.39 3.14 1.08 4.42l3.24-2.66z"
      />
      <path
        fill="#FBBC05"
        d="M12 6.06c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3.01 14.76 2 12 2A10 10 0 0 0 2.89 7.58l3.43 2.66c.8-2.4 3.04-4.18 5.68-4.18z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      className="h-4 w-4 fill-current"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!pw) return { score: 0, label: "Min 8 chars", color: "#64748B" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "#FB7185" };
  if (score === 2) return { score: 2, label: "Fair", color: "#FBBF24" };
  if (score === 3) return { score: 3, label: "Good", color: "#38BDF8" };
  return { score: 4, label: "Strong", color: "#34D399" };
}

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [minecraftIgn, setMinecraftIgn] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const ignCheck = useMemo(
    () =>
      minecraftIgn.trim()
        ? validateMinecraftIgn(minecraftIgn)
        : { valid: true },
    [minecraftIgn]
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
      setError(
        "Username must be 3–20 characters using letters, numbers, or underscores."
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!ignCheck.valid) {
      setError(ignCheck.error || "Invalid Minecraft IGN.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password,
          minecraftIgn: minecraftIgn.trim(),
        }),
      });
      const data = (await res.json()) as { user?: SafeUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not create account.");
        return;
      }

      setUser(data.user);
      showToast(`Account created — welcome, ${data.user.displayName}!`, {
        description: "Your Krypton Network profile is live.",
        kind: "success",
      });
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error while creating account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-lg flex-col justify-center px-4 py-10 sm:px-6">
      <SpotlightCard
        accent="#E83BF5"
        lift={false}
        className="overflow-hidden p-6 shadow-[0_28px_90px_rgba(0,0,0,0.75)] sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#00D2FF] via-[#8B5CF6] to-[#E83BF5]"
        />

        <div className="flex flex-col items-center text-center">
          <BrandLogo size={50} />
          <p className="mt-3.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#E83BF5]">
            Unified Network Account
          </p>
          <h1 className="display-heading mt-1 text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
            Create Your Krypton Profile
          </h1>
          <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
            Upload a custom avatar, link your Minecraft IGN, and manage all
            forum posts, tickets, and applications in one place.
          </p>
        </div>

        {/* OAuth Quick Registration Buttons */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href="/api/auth/oauth/google"
            className="flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F5F7FA] transition hover:border-white/25 hover:bg-white/[0.08] active:scale-[0.98]"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </a>

          <a
            href="/api/auth/oauth/github"
            className="flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F5F7FA] transition hover:border-white/25 hover:bg-white/[0.08] active:scale-[0.98]"
          >
            <GitHubIcon />
            <span>Continue with GitHub</span>
          </a>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-500">
            or register with email
          </span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: AAA_EASE }}
              className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Username *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="krypton_player"
                  className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2.5 pl-10 pr-3 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2.5 pl-10 pr-3 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Optional Minecraft IGN with Live Skin Head Preview */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                Minecraft IGN (Optional — syncs skin & store)
              </label>
              {minecraftIgn.trim() && ignCheck.valid && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Valid IGN
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <McAvatar
                username={minecraftIgn || username || "Steve"}
                size={42}
                className="rounded-xl"
              />
              <input
                type="text"
                value={minecraftIgn}
                onChange={(e) => setMinecraftIgn(e.target.value)}
                placeholder="e.g. ZXP_GAMING"
                className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
              />
            </div>
            {minecraftIgn.trim() && !ignCheck.valid && (
              <p className="mt-1 text-[11px] text-rose-400">{ignCheck.error}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8+ characters"
                  className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2.5 pl-10 pr-10 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="min-h-[46px] w-full rounded-xl border border-white/[0.1] bg-[#05070D] py-2.5 pl-10 pr-3 text-base text-[#F5F7FA] placeholder-slate-500 outline-none transition focus:border-[#00D2FF] sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* 4-Bar Password Strength Meter */}
          <div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: strength.score >= bar ? "100%" : "0%",
                      backgroundColor: strength.color,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[10.5px]">
              <span className="text-slate-500">Password Strength</span>
              <span style={{ color: strength.color }}>{strength.label}</span>
            </div>
          </div>

          <MagneticButton className="w-full">
            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-3 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </MagneticButton>
        </form>

        <p className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#00D2FF] transition hover:underline"
          >
            Sign In →
          </Link>
        </p>
      </SpotlightCard>
    </PageTransition>
  );
}
