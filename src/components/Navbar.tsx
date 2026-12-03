"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  LifeBuoy,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  ShoppingBag,
  User,
  UserPlus,
  Wifi,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./BrandLogo";
import { McAvatar } from "./McAvatar";
import { useToast } from "./ToastProvider";
import { useLiveData } from "./LiveDataProvider";
import { useAuth } from "@/context/AuthContext";
import { AAA_EASE, MagneticButton } from "./motion/MotionPrimitives";

interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [ipTooltip, setIpTooltip] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ringBurst, setRingBurst] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const { copyServerIp, showToast } = useToast();
  const { server, serverLoading } = useLiveData();
  const { user, logout } = useAuth();

  // Direct zero-rerender scroll progress bar + instant 24px threshold check
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  });

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  // Body scroll lock when mobile navigation drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  // Close account dropdown on outside click
  useEffect(() => {
    if (!accountOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [accountOpen]);

  const applyHref = siteConfig.staffApplicationExternalUrl || "/apply";
  const applyExternal = Boolean(siteConfig.staffApplicationExternalUrl);

  const navItems: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "Forums", href: "/forums" },
    { label: "Status", href: "/status" },
    { label: "Support", href: "/support" },
    { label: "Apply", href: applyHref, external: applyExternal },
    { label: "About", href: "/about" },
  ];

  const handleCopy = () => {
    copyServerIp();
    setCopied(true);
    setRingBurst((n) => n + 1);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    setMobileOpen(false);
    await logout();
    showToast("Signed out", {
      description: "See you soon on Krypton Network.",
      kind: "info",
    });
    router.refresh();
  };

  const isOnline = server?.online ?? false;
  const isStaff =
    user?.role === "Owner" ||
    user?.role === "Staff" ||
    user?.role === "Admin";

  return (
    <header className="sticky top-0 z-50 w-full px-3 pt-2.5 sm:px-6 sm:pt-3">
      <nav
        className={`relative mx-auto flex items-center justify-between gap-2.5 px-3.5 transition-[background-color,border-color,box-shadow,padding,max-width] duration-[140ms] ease-out sm:px-5 ${
          scrolled
            ? "max-w-[1120px] rounded-full border border-white/[0.11] bg-[#070A14]/90 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
            : "max-w-7xl rounded-2xl border border-white/[0.07] bg-[#070A14]/68 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:py-3"
        }`}
      >
        {/* Left: Transparent Logo + Wordmark */}
        <Link
          href="/"
          className="group flex min-h-[40px] shrink-0 items-center gap-2.5"
        >
          <BrandLogo
            size={scrolled ? 30 : 34}
            className="transition-transform duration-150 ease-out group-hover:rotate-6 group-hover:scale-105"
          />
          <span className="font-display text-base font-bold tracking-[0.02em] text-[#F5F7FA] sm:text-lg">
            KRYPTON
          </span>
        </Link>

        {/* Center Navigation with Gliding Active Pill & Hover Ghost (Desktop lg+) */}
        <div
          className="hidden items-center gap-0.5 lg:flex"
          onMouseLeave={() => setHoveredNav(null)}
        >
          {navItems.map((item) => {
            const active =
              !item.external &&
              (item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href));
            const isHovered = hoveredNav === item.label;

            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredNav(item.label)}
                  className="relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-slate-300 transition-colors hover:text-[#F5F7FA]"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="navbar-hover-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white/[0.05]"
                    />
                  )}
                  <span>{item.label}</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredNav(item.label)}
                className={`relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                  active
                    ? "text-[#F5F7FA]"
                    : "text-slate-400 hover:text-[#F5F7FA]"
                }`}
              >
                {isHovered && !active && (
                  <motion.span
                    layoutId="navbar-hover-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.05]"
                  />
                )}
                {active && (
                  <>
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full border border-white/[0.13] bg-white/[0.075] shadow-[0_0_20px_rgba(0,210,255,0.12)]"
                    />
                    <motion.span
                      layoutId="navbar-active-bar"
                      transition={{ type: "spring", stiffness: 460, damping: 32 }}
                      className="absolute inset-x-3.5 -bottom-[1px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#00D2FF] to-transparent"
                    />
                  </>
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Desktop Right: IP Chip + STORE + Account Slot (lg+) */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Interactive IP Chip */}
          <div
            className="relative hidden xl:block"
            onMouseEnter={() => setIpTooltip(true)}
            onMouseLeave={() => setIpTooltip(false)}
          >
            <button
              type="button"
              onClick={handleCopy}
              className="group relative flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.035] px-3 py-1.5 text-xs transition hover:border-[#00D2FF]/50 hover:bg-white/[0.065] active:scale-95"
            >
              {ringBurst > 0 && (
                <motion.span
                  key={ringBurst}
                  aria-hidden="true"
                  initial={{ opacity: 0.85, scale: 0.9 }}
                  animate={{ opacity: 0, scale: 1.35 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-[#00D2FF]"
                />
              )}

              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                    isOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
              </span>

              <span className="font-mono-tech text-[11.5px] font-medium text-slate-200 transition-colors group-hover:text-white">
                {siteConfig.serverIp}
              </span>

              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400 transition group-hover:text-[#00D2FF]" />
              )}
            </button>

            <AnimatePresence>
              {ipTooltip && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.14, ease: AAA_EASE }}
                  className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#0B0F1E]/95 px-3 py-1.5 font-mono-tech text-[11px] text-slate-200 shadow-xl backdrop-blur-xl"
                >
                  Click to copy IP • {siteConfig.shortVersions}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Standout STORE CTA */}
          <MagneticButton maxPull={5} sheen={false}>
            <a
              href={siteConfig.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/store store-cta-button inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-bold tracking-[0.05em]"
            >
              <ShoppingBag className="h-3.5 w-3.5 transition-transform duration-200 group-hover/store:-translate-y-0.5" />
              <span>STORE</span>
            </a>
          </MagneticButton>

          {/* Account Slot */}
          {user ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] py-1 pl-1.5 pr-3 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00D2FF]/50 hover:bg-white/[0.09]"
              >
                <McAvatar
                  username={user.minecraftIgn || user.displayName}
                  customAvatarUrl={user.avatarUrl}
                  size={26}
                  className="rounded-full"
                />
                <span className="max-w-[96px] truncate">
                  {user.displayName}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${
                    accountOpen ? "rotate-180 text-[#00D2FF]" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="absolute right-0 top-full mt-2.5 w-60 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#090D1B]/98 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
                  >
                    <div className="border-b border-white/[0.08] px-3 py-2.5">
                      <p className="truncate font-display text-sm font-bold text-[#F5F7FA]">
                        {user.displayName}
                      </p>
                      <p className="truncate font-mono-tech text-[11px] text-slate-400">
                        @{user.username}
                        {user.minecraftIgn ? ` • ${user.minecraftIgn}` : ""}
                      </p>
                    </div>

                    <div className="mt-1 space-y-0.5 text-xs">
                      {isStaff && (
                        <Link
                          href="/staff"
                          onClick={() => setAccountOpen(false)}
                          className="mb-1 flex items-center justify-between rounded-xl border border-[#E83BF5]/35 bg-gradient-to-r from-[#00D2FF]/12 to-[#E83BF5]/15 px-3 py-2 font-semibold text-[#F5F7FA] transition hover:border-[#00D2FF]/55"
                        >
                          <span className="flex items-center gap-2.5">
                            <Shield className="h-3.5 w-3.5 text-[#E83BF5]" />
                            <span>Staff Panel</span>
                          </span>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-tech text-[9.5px] uppercase text-[#00D2FF]">
                            {user.role}
                          </span>
                        </Link>
                      )}
                      <Link
                        href="/profile"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <User className="h-3.5 w-3.5 text-[#00D2FF]" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        href="/profile?tab=edit"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <Settings className="h-3.5 w-3.5 text-slate-400" />
                        <span>Account Settings</span>
                      </Link>
                      <Link
                        href="/profile?tab=activity"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#E83BF5]" />
                        <span>My Forum Threads</span>
                      </Link>
                      <Link
                        href="/support?filter=mine"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <LifeBuoy className="h-3.5 w-3.5 text-emerald-400" />
                        <span>My Support Tickets</span>
                      </Link>
                      <Link
                        href="/profile?tab=activity"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <FileText className="h-3.5 w-3.5 text-amber-300" />
                        <span>My Applications</span>
                      </Link>
                      <a
                        href={siteConfig.storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShoppingBag className="h-3.5 w-3.5 text-[#00D2FF]" />
                          <span>Store Sync</span>
                        </span>
                        <ExternalLink className="h-3 w-3 text-slate-500" />
                      </a>
                    </div>

                    <div className="mt-1 border-t border-white/[0.08] pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#F5F7FA] transition hover:border-[#00D2FF]/50 hover:bg-white/[0.08]"
            >
              <LogIn className="h-3.5 w-3.5 text-[#00D2FF]" />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile / Tablet Controls (< lg): Compact IP Copy Pill + Account + Hamburger-to-X */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/[0.11] bg-white/[0.04] px-2.5 py-1.5 font-mono-tech text-[11px] font-medium text-slate-200 active:scale-95"
            aria-label="Copy Server IP"
            title={`Copy ${siteConfig.serverIp}`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                isOnline ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className="hidden xs:inline sm:inline">
              {copied ? "Copied!" : siteConfig.serverIp}
            </span>
            <span className="xs:hidden sm:hidden">
              {copied ? "Copied" : "IP"}
            </span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#00D2FF]" />
            )}
          </button>

          {user ? (
            <Link
              href="/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] active:scale-95"
              aria-label="Open profile"
            >
              <McAvatar
                username={user.minecraftIgn || user.displayName}
                customAvatarUrl={user.avatarUrl}
                size={28}
                className="rounded-full"
              />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#F5F7FA] active:scale-95"
              aria-label="Sign in"
            >
              <LogIn className="h-3.5 w-3.5 text-[#00D2FF]" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.05] text-slate-200 transition hover:text-white active:scale-95"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.14 }}
                >
                  <X className="h-4 w-4 text-[#00D2FF]" />
                </motion.span>
              ) : (
                <motion.span
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.14 }}
                >
                  <Menu className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Zero-rerender GPU Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 bottom-0 h-[1.5px] overflow-hidden rounded-full"
        >
          <motion.div
            style={{ scaleX: scrollYProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-gradient-to-r from-[#00D2FF] via-[#8B5CF6] to-[#E83BF5] opacity-90 will-change-transform"
          />
        </div>
      </nav>

      {/* Full-Screen Frosted Mobile & Tablet Drawer (< lg) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-[68px] z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: AAA_EASE }}
              className="relative z-50 mx-auto mt-2 max-h-[calc(100dvh-84px)] max-w-2xl overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#080B16]/98 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_28px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl lg:hidden"
            >
              {/* Account Quick-Strip */}
              {user ? (
                <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-3">
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <McAvatar
                      username={user.minecraftIgn || user.displayName}
                      customAvatarUrl={user.avatarUrl}
                      size={38}
                      className="rounded-xl"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#F5F7FA]">
                        {user.displayName}
                      </p>
                      <p className="truncate font-mono-tech text-[11px] text-[#00D2FF]">
                        @{user.username}
                        {user.minecraftIgn ? ` • ${user.minecraftIgn}` : ""}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300"
                      aria-label="Sign out"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 text-xs font-semibold text-[#F5F7FA] active:scale-[0.98]"
                  >
                    <LogIn className="h-4 w-4 text-[#00D2FF]" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3 text-xs font-semibold text-[#00D2FF] active:scale-[0.98]"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Create Account</span>
                  </Link>
                </div>
              )}

              {/* Role-Gated Staff Panel Shortcut (Hidden from Member/VIP/Guest) */}
              {isStaff && (
                <Link
                  href="/staff"
                  onClick={() => setMobileOpen(false)}
                  className="mb-3 flex min-h-[46px] items-center justify-between rounded-xl border border-[#E83BF5]/40 bg-gradient-to-r from-[#00D2FF]/12 to-[#E83BF5]/16 px-4 text-xs font-bold text-[#F5F7FA]"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#E83BF5]" />
                    <span>Staff Panel</span>
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono-tech text-[10px] uppercase text-[#00D2FF]">
                    {user?.role}
                  </span>
                </Link>
              )}

              {/* Primary Navigation Links (min-h-[48px]) */}
              <div className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active =
                    !item.external &&
                    (item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href));

                  return item.external ? (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[48px] items-center justify-between rounded-xl px-4 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white active:scale-[0.99]"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="h-4 w-4 text-slate-500" />
                    </a>
                  ) : (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-sm font-semibold transition active:scale-[0.99] ${
                        active
                          ? "border border-[#00D2FF]/30 bg-[#00D2FF]/[0.08] text-[#F5F7FA]"
                          : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-[#00D2FF] shadow-[0_0_8px_#00D2FF]" />
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Dedicated Quick Connection Card */}
              <div className="mt-3 rounded-2xl border border-white/[0.09] bg-[#05070D]/90 p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-slate-400">
                    <Wifi className="h-3.5 w-3.5 text-[#00D2FF]" />
                    Quick Connection • {siteConfig.shortVersions}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono-tech font-semibold ${
                      isOnline ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isOnline ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                    />
                    {serverLoading
                      ? "Probing"
                      : isOnline
                      ? `${server?.players.online ?? 0} Online`
                      : "Standby"}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate font-mono-tech text-sm font-semibold text-[#F5F7FA]">
                    {siteConfig.serverIp}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#00D2FF]/45 bg-[#00D2FF]/15 px-3.5 font-mono-tech text-xs font-semibold text-[#00D2FF] active:scale-95"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy IP</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Prominent Store & Discord CTAs */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href={siteConfig.discordInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#5865F2]/45 bg-[#5865F2]/18 px-3 font-display text-xs font-bold text-[#E0E7FF] active:scale-[0.98]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Join Discord</span>
                </a>
                <a
                  href={siteConfig.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="store-cta-button flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 font-display text-xs font-bold tracking-wider active:scale-[0.98]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>VISIT STORE</span>
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
