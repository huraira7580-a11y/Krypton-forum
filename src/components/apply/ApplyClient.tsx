"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Hammer,
  Headphones,
  MessageCircle,
  Palette,
  Send,
  Shield,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react";
import { siteConfig, type StaffRoleSpec } from "@/config/site";
import type { StaffApplication, StaffDepartment } from "@/types/krypton";
import {
  AVAILABILITY_OPTIONS,
  TIMEZONE_OPTIONS,
  detectUserTimezone,
  isMeaningfulText,
  validateAge,
  validateDiscordUsername,
  validateMinecraftIgn,
  validateTimezone,
  validateUrlField,
} from "@/lib/validation";
import { McAvatar } from "@/components/McAvatar";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/context/AuthContext";
import {
  AAA_EASE,
  MagneticButton,
  PageTransition,
  ScrollReveal,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

const DEPARTMENT_TABS: ("All Positions" | StaffDepartment)[] = [
  "All Positions",
  "Moderation & Support",
  "Community & Events",
  "Development",
  "Creative & Media",
];

function getRoleIcon(role: StaffRoleSpec) {
  if (role.department === "Development") return Code2;
  if (role.department === "Community & Events") return MessageCircle;
  if (role.id === "builder") return Hammer;
  if (role.id === "designer") return Palette;
  if (role.id.includes("media")) return Video;
  if (role.id === "helper" || role.id === "support-team") return Headphones;
  return Shield;
}

export function ApplyClient() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [selectedDept, setSelectedDept] =
    useState<"All Positions" | StaffDepartment>("All Positions");
  const [inspectRole, setInspectRole] = useState<StaffRoleSpec | null>(null);
  const [hoveredLadderNode, setHoveredLadderNode] = useState<string | null>(
    null
  );

  // Application Wizard State (Streamlined 11 Official Roles across 4 Departments)
  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [roleId, setRoleId] = useState<string>("helper");
  const [ign, setIgn] = useState("");
  const [discord, setDiscord] = useState("");
  const [age, setAge] = useState("");
  const [timezone, setTimezone] = useState(
    "UTC+00:00 — London / Dublin (GMT)"
  );
  const [availability, setAvailability] = useState<string>(
    AVAILABILITY_OPTIONS[1]
  );
  const [noPriorExperience, setNoPriorExperience] = useState(false);
  const [experience, setExperience] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [whyKrypton, setWhyKrypton] = useState("");
  const [scenarioAnswer, setScenarioAnswer] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<StaffApplication | null>(
    null
  );

  // Auto-detect browser timezone on mount
  useEffect(() => {
    setTimezone(detectUserTimezone());
  }, []);

  // Pre-fill IGN & Discord from authenticated user
  useEffect(() => {
    if (!user) return;
    if (!ign && user.minecraftIgn) setIgn(user.minecraftIgn);
    if (!discord && user.discordUsername) setDiscord(user.discordUsername);
  }, [user, ign, discord]);

  // Body scroll lock when Role Drawer or Wizard Modal is open
  useEffect(() => {
    if (!inspectRole && !wizardOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [inspectRole, wizardOpen]);

  const selectedRole =
    siteConfig.staffRoles.find((r) => r.id === roleId) ??
    siteConfig.staffRoles[0];

  const visibleRoles = useMemo(() => {
    if (selectedDept === "All Positions") return siteConfig.staffRoles;
    return siteConfig.staffRoles.filter((r) => r.department === selectedDept);
  }, [selectedDept]);

  const deptCounts = useMemo(() => {
    const map: Record<string, number> = {
      "All Positions": siteConfig.staffRoles.length,
    };
    for (const d of DEPARTMENT_TABS) {
      if (d !== "All Positions") {
        map[d] = siteConfig.staffRoles.filter((r) => r.department === d).length;
      }
    }
    return map;
  }, []);

  const startApplicationFor = (role: StaffRoleSpec) => {
    if (siteConfig.staffApplicationExternalUrl) {
      window.open(
        siteConfig.staffApplicationExternalUrl,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }
    setRoleId(role.id);
    setInspectRole(null);
    setSubmittedApp(null);
    setTouched({});
    setStepDirection(1);
    setStep(1);
    setWizardOpen(true);
  };

  // Strict Real-Time Validation Engine (mirrors server API 1:1)
  const ignCheck = validateMinecraftIgn(ign);
  const discordCheck = validateDiscordUsername(discord);
  const ageCheck = validateAge(age);
  const tzCheck = validateTimezone(timezone);

  const expCheck = noPriorExperience
    ? { valid: true, charCount: 0, wordCount: 0 }
    : isMeaningfulText(experience, 25, 5, "Previous experience");
  const portfolioCheck = validateUrlField(portfolioUrl, {
    required: Boolean(selectedRole.needsPortfolio),
    httpsOnly: false,
    label: "Portfolio / Channel URL",
  });
  const whyCheck = isMeaningfulText(
    whyKrypton,
    80,
    15,
    "Why Krypton Network"
  );
  const scenarioCheck = isMeaningfulText(
    scenarioAnswer,
    100,
    18,
    "Scenario response"
  );

  const step1Valid =
    ignCheck.valid && discordCheck.valid && ageCheck.valid && tzCheck.valid;
  const step2Valid = expCheck.valid && portfolioCheck.valid && whyCheck.valid;
  const step3Valid = scenarioCheck.valid && agreed;

  const handleNextFromStep1 = () => {
    setTouched((p) => ({
      ...p,
      ign: true,
      discord: true,
      age: true,
      timezone: true,
    }));
    if (!step1Valid) {
      showToast("Please complete Step 1 accurately", {
        description:
          ignCheck.error ||
          discordCheck.error ||
          ageCheck.error ||
          tzCheck.error,
        kind: "error",
      });
      return;
    }
    setStepDirection(1);
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    setTouched((p) => ({
      ...p,
      experience: true,
      portfolioUrl: true,
      whyKrypton: true,
    }));
    if (!step2Valid) {
      showToast("Please complete Step 2 accurately", {
        description:
          expCheck.error || portfolioCheck.error || whyCheck.error,
        kind: "error",
      });
      return;
    }
    setStepDirection(1);
    setStep(3);
  };

  const goBackToStep = (target: 1 | 2) => {
    setStepDirection(-1);
    setStep(target);
  };

  const handleAutoDetectTz = () => {
    const detected = detectUserTimezone();
    setTimezone(detected);
    showToast("Timezone detected", {
      description: detected,
      kind: "info",
    });
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched((p) => ({ ...p, scenarioAnswer: true, agreed: true }));

    if (!scenarioCheck.valid) {
      showToast("Scenario response needs more detail", {
        description: scenarioCheck.error,
        kind: "error",
      });
      return;
    }
    if (!agreed) {
      showToast("Please confirm the staff integrity agreement", {
        kind: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: selectedRole.id,
          ign: ign.trim(),
          discord: discord.trim().toLowerCase(),
          age: Number(age),
          timezone,
          availability,
          noPriorExperience,
          experience: experience.trim(),
          portfolioUrl: portfolioUrl.trim() || undefined,
          whyKrypton: whyKrypton.trim(),
          scenarioAnswer: scenarioAnswer.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Application failed");

      const app = data.application as StaffApplication;
      setSubmittedApp(app);
      showToast(`Application ${app.id} received`, {
        description: `Submitted for ${app.roleTitle}.`,
        kind: "success",
      });
    } catch (err) {
      showToast("Submission failed", {
        description: err instanceof Error ? err.message : "Try again.",
        kind: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadgeStyle = (status: StaffRoleSpec["status"]) => {
    if (status === "OPEN") {
      return "border-emerald-400/35 bg-emerald-400/10 text-emerald-300";
    }
    if (status === "SELECTIVE") {
      return "border-amber-400/35 bg-amber-400/10 text-amber-300";
    }
    return "border-rose-400/35 bg-rose-400/10 text-rose-300";
  };

  return (
    <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* ====================================================================
          CINEMATIC CAREERS HEADER (11 ROLES ACROSS 4 DEPARTMENTS)
      ==================================================================== */}
      <ScrollReveal>
        <SpotlightCard
          accent="#E83BF5"
          lift={false}
          className="overflow-hidden p-6 sm:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(232,59,245,0.16) 0%, rgba(0,210,255,0.14) 50%, transparent 72%)",
            }}
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 font-mono-tech text-[11px] font-medium text-emerald-300 sm:text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>
                Recruitment Open — {siteConfig.staffRoles.length} Official Roles
                Across 4 Departments
              </span>
            </div>

            <h1 className="display-heading mt-5 text-3xl font-bold leading-[1.08] text-[#F5F7FA] sm:text-6xl">
              Shape the Future of Krypton.
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-lg">
              Join the team behind{" "}
              <span className="font-mono-tech text-sm text-[#00D2FF]">
                {siteConfig.serverIp}
              </span>{" "}
              — spanning Moderation & Support, Community & Events, Java
              Development, and Creative & Media.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => startApplicationFor(siteConfig.staffRoles[0])}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-3 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white"
                >
                  <span>Start Application</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </MagneticButton>
              <a
                href="#open-roles"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:text-white"
              >
                <Users className="h-4 w-4 text-[#00D2FF]" />
                <span>Explore All {siteConfig.staffRoles.length} Roles</span>
              </a>
            </div>
          </div>
        </SpotlightCard>
      </ScrollReveal>

      {/* ====================================================================
          INTERACTIVE STAFF PROGRESSION LADDER VISUALIZER
      ==================================================================== */}
      <ScrollReveal delay={0.08} className="mt-10 sm:mt-12">
        <div className="rounded-2xl border border-white/[0.08] bg-[#090C16]/88 p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                Growth & Promotion Architecture
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[#F5F7FA] sm:text-2xl">
                Staff Career Progression Tracks
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-slate-500">
              Tap any role node to inspect details
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {siteConfig.progressionTracks.map((track) => (
              <div
                key={track.name}
                className="rounded-xl border border-white/[0.06] bg-[#05070D]/75 p-4 sm:p-5"
              >
                <p className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {track.name}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {track.steps.map((node, idx) => {
                    const key = `${track.name}-${node.label}`;
                    const active = hoveredLadderNode === key;
                    return (
                      <React.Fragment key={key}>
                        <motion.button
                          type="button"
                          onMouseEnter={() => setHoveredLadderNode(key)}
                          onMouseLeave={() => setHoveredLadderNode(null)}
                          onClick={() => {
                            const matched = siteConfig.staffRoles.find(
                              (r) =>
                                r.title.toLowerCase() ===
                                  node.label.toLowerCase() ||
                                r.shortRole.toLowerCase() ===
                                  node.label.toLowerCase()
                            );
                            if (matched) setInspectRole(matched);
                          }}
                          whileTap={{ scale: 0.96 }}
                          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 font-mono-tech text-xs font-semibold transition"
                          style={{
                            color: node.color,
                            borderColor: active
                              ? node.color
                              : `${node.color}44`,
                            backgroundColor: active
                              ? `${node.color}24`
                              : `${node.color}10`,
                            boxShadow: active
                              ? `0 0 20px ${node.color}45`
                              : "none",
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: node.color,
                              boxShadow: `0 0 8px ${node.color}`,
                            }}
                          />
                          {node.label}
                        </motion.button>

                        {idx < track.steps.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* ====================================================================
          4 DEPARTMENT TABS + 11 STREAMLINED OFFICIAL ROLES GRID
      ==================================================================== */}
      <section id="open-roles" className="mt-14 sm:mt-16">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="display-heading text-3xl font-bold text-[#F5F7FA]">
                Official Network Positions
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Filter by department or tap any role card to inspect full
                responsibilities, requirements, and perks.
              </p>
            </div>
            <span className="font-mono-tech text-xs text-slate-400">
              Showing {visibleRoles.length} of {siteConfig.staffRoles.length}{" "}
              roles
            </span>
          </div>

          {/* Department Filter Bar with Gliding Pill */}
          <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#090C16]/90 p-1.5">
            {DEPARTMENT_TABS.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`relative flex min-h-[40px] shrink-0 snap-start items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "text-[#F5F7FA]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="apply-dept-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="absolute inset-0 -z-10 rounded-xl border border-white/15 bg-white/[0.09] shadow-[0_0_20px_rgba(0,210,255,0.12)]"
                    />
                  )}
                  <span>{dept}</span>
                  <span className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300">
                    {deptCounts[dept] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Animated PopLayout Roles Grid */}
        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleRoles.map((role) => {
              const Icon = getRoleIcon(role);
              return (
                <motion.div
                  key={role.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.26, ease: AAA_EASE }}
                >
                  <SpotlightCard
                    accent={role.accent}
                    tilt
                    onClick={() => setInspectRole(role)}
                    className="h-full cursor-pointer p-5 sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity group-hover/spot:opacity-100"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${role.accent}, transparent)`,
                      }}
                    />

                    <div className="flex h-full flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover/spot:scale-110"
                              style={{
                                color: role.accent,
                                borderColor: `${role.accent}4D`,
                                backgroundColor: `${role.accent}16`,
                                boxShadow: `0 0 16px ${role.accent}22`,
                              }}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-bold text-[#F5F7FA]">
                                {role.title}
                              </h3>
                              <span
                                className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider"
                                style={{ color: role.accent }}
                              >
                                [{role.shortRole}]
                              </span>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold uppercase ${statusBadgeStyle(
                              role.status
                            )}`}
                          >
                            {role.status}
                          </span>
                        </div>

                        <p className="mt-3 inline-block rounded border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 font-mono-tech text-[10px] text-slate-400">
                          {role.department}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                          {role.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
                        <span className="text-xs font-medium text-slate-400 transition-colors group-hover/spot:text-slate-200">
                          View details & apply
                        </span>
                        <span
                          className="inline-flex items-center gap-1 font-display text-xs font-semibold transition-transform group-hover/spot:translate-x-1"
                          style={{ color: role.accent }}
                        >
                          Inspect <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      {/* ====================================================================
          ROLE DETAILS DRAWER (BOTTOM-SHEET ON MOBILE, SLIDE-OVER ON DESKTOP)
      ==================================================================== */}
      <AnimatePresence>
        {inspectRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectRole(null)}
            className="fixed inset-0 z-[95] flex items-end justify-end bg-black/80 backdrop-blur-sm sm:items-stretch"
          >
            <motion.div
              initial={{ y: 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/[0.12] bg-[#090C16] pb-[env(safe-area-inset-bottom)] shadow-2xl sm:h-full sm:max-h-none sm:max-w-xl sm:rounded-none sm:border-l sm:border-t-0"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase"
                      style={{
                        color: inspectRole.accent,
                        backgroundColor: `${inspectRole.accent}18`,
                        border: `1px solid ${inspectRole.accent}48`,
                      }}
                    >
                      [{inspectRole.shortRole}]
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase ${statusBadgeStyle(
                        inspectRole.status
                      )}`}
                    >
                      {inspectRole.status}
                    </span>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      {inspectRole.department}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-display text-2xl font-bold text-[#F5F7FA]">
                    {inspectRole.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {inspectRole.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectRole(null)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white"
                  aria-label="Close role drawer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
                <div>
                  <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Responsibilities
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                    {inspectRole.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: inspectRole.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/[0.07] pt-5">
                  <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Requirements
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                    {inspectRole.requirements.map((req) => (
                      <li key={req} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/[0.07] pt-5">
                  <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    Team Perks
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {inspectRole.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <Sparkles
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: inspectRole.accent }}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-white/[0.08] bg-[#060911] p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => startApplicationFor(inspectRole)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F5F7FA] py-3 font-display text-xs font-bold tracking-wide text-[#05070D] transition hover:bg-white"
                >
                  <span>Apply for {inspectRole.title}</span>
                  {siteConfig.staffApplicationExternalUrl ? (
                    <ExternalLink className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          3-STEP APPLICATION WIZARD WITH STRICT ANTI-GIBBERISH VALIDATION
      ==================================================================== */}
      <AnimatePresence>
        {wizardOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWizardOpen(false)}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/[0.12] bg-[#090C16] pb-[env(safe-area-inset-bottom)] shadow-[0_32px_100px_rgba(0,0,0,0.85)] sm:rounded-2xl"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
                <div>
                  <p
                    className="font-mono-tech text-[11px] uppercase tracking-widest"
                    style={{ color: selectedRole.accent }}
                  >
                    {submittedApp
                      ? "Application Confirmed"
                      : `Step ${step} of 3 — ${selectedRole.title}`}
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold text-[#F5F7FA]">
                    {submittedApp
                      ? "Submission Received"
                      : "Krypton Network Staff Application"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setWizardOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white"
                  aria-label="Close wizard"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Animated Step Progress Bar */}
              {!submittedApp && (
                <div className="grid grid-cols-3 gap-2 bg-[#060911] px-5 py-3 sm:px-6">
                  {[
                    { n: 1, label: "1. Identity" },
                    { n: 2, label: "2. Experience" },
                    { n: 3, label: "3. Scenario" },
                  ].map((s) => (
                    <div key={s.n} className="space-y-1.5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={false}
                          animate={{ width: step >= s.n ? "100%" : "0%" }}
                          transition={{ duration: 0.3, ease: AAA_EASE }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: selectedRole.accent }}
                        />
                      </div>
                      <p
                        className={`font-mono-tech text-[10px] ${
                          step >= s.n ? "text-[#F5F7FA]" : "text-slate-500"
                        }`}
                      >
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Wizard Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {submittedApp ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="py-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{ duration: 0.5 }}
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-400/15 text-emerald-400"
                    >
                      <CheckCircle2 className="h-8 w-8" />
                    </motion.div>

                    <p className="mt-4 font-mono-tech text-sm font-semibold text-[#00D2FF]">
                      Reference ID: {submittedApp.id}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F7FA]">
                      Thanks for Applying, {submittedApp.ign}!
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                      Your application for{" "}
                      <strong className="text-[#F5F7FA]">
                        {submittedApp.roleTitle}
                      </strong>{" "}
                      has been logged for Phase 1 Review. Please make sure you
                      are in our Discord server so leadership can contact{" "}
                      <span className="font-mono-tech text-slate-200">
                        {submittedApp.discord}
                      </span>
                      .
                    </p>

                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <a
                        href={siteConfig.discordInviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5865F2] px-5 py-2.5 text-xs font-semibold text-white"
                      >
                        Join Krypton Discord{" "}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setWizardOpen(false)}
                        className="min-h-[44px] rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
                      >
                        Done
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmitApplication} className="space-y-5">
                    <AnimatePresence mode="wait" initial={false}>
                      {/* ================= STEP 1: IDENTITY ================= */}
                      {step === 1 && (
                        <motion.div
                          key="step-1"
                          initial={{ opacity: 0, x: stepDirection * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -24 }}
                          transition={{ duration: 0.22, ease: AAA_EASE }}
                          className="space-y-4"
                        >
                          {/* Live Minecraft Head Preview + Role Switcher */}
                          <div className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#05070D] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3.5">
                              <McAvatar
                                username={ign || "Steve"}
                                customAvatarUrl={user?.avatarUrl}
                                size={50}
                                className="rounded-xl"
                              />
                              <div className="min-w-0">
                                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                                  Live Applicant Preview
                                </p>
                                <p className="truncate font-display text-base font-bold text-[#F5F7FA]">
                                  {ign.trim() || "Enter your IGN below"}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {selectedRole.department}
                                </p>
                              </div>
                            </div>

                            <div className="sm:w-56">
                              <label className="mb-1 block font-mono-tech text-[10px] uppercase text-slate-500">
                                Position ({siteConfig.staffRoles.length} Roles)
                              </label>
                              <select
                                value={roleId}
                                onChange={(e) => setRoleId(e.target.value)}
                                className="min-h-[42px] w-full rounded-lg border border-white/[0.12] bg-[#090C16] px-3 py-1.5 text-base font-medium text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-xs"
                              >
                                {siteConfig.staffRoles.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.title} ({r.department})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-xs font-medium text-slate-300">
                                  Minecraft IGN *
                                </label>
                                {ign.trim().length > 0 && ignCheck.valid && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                )}
                              </div>
                              <input
                                type="text"
                                required
                                value={ign}
                                onBlur={() =>
                                  setTouched((p) => ({ ...p, ign: true }))
                                }
                                onChange={(e) => setIgn(e.target.value)}
                                placeholder="3–16 chars (e.g. ZXP_GAMING)"
                                className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                              />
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
                                {discord.trim().length > 0 &&
                                  discordCheck.valid && (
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
                                placeholder="e.g. zxp_member (no spaces)"
                                className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                              />
                              {touched.discord && !discordCheck.valid && (
                                <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                  <AlertCircle className="h-3 w-3 shrink-0" />
                                  <span>{discordCheck.error}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-xs font-medium text-slate-300">
                                  Age (1–100) *
                                </label>
                                {age.trim().length > 0 && ageCheck.valid && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                )}
                              </div>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={100}
                                step={1}
                                required
                                value={age}
                                onBlur={() =>
                                  setTouched((p) => ({ ...p, age: true }))
                                }
                                onChange={(e) => setAge(e.target.value)}
                                placeholder="Enter age (1–100)"
                                className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                              />
                              {(touched.age || age.trim().length > 0) &&
                                !ageCheck.valid && (
                                  <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    <span>{ageCheck.error}</span>
                                  </p>
                                )}
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                Weekly Availability *
                              </label>
                              <select
                                value={availability}
                                onChange={(e) =>
                                  setAvailability(e.target.value)
                                }
                                className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                              >
                                {AVAILABILITY_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <label className="text-xs font-medium text-slate-300">
                                Timezone *
                              </label>
                              <button
                                type="button"
                                onClick={handleAutoDetectTz}
                                className="inline-flex items-center gap-1 rounded-md border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-2 py-0.5 font-mono-tech text-[10.5px] font-semibold text-[#00D2FF] transition hover:bg-[#00D2FF]/20"
                              >
                                <Compass className="h-3 w-3" />
                                <span>Auto-Detect</span>
                              </button>
                            </div>
                            <select
                              value={timezone}
                              onChange={(e) => setTimezone(e.target.value)}
                              className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] outline-none focus:border-[#00D2FF] sm:text-sm"
                            >
                              {TIMEZONE_OPTIONS.map((tz) => (
                                <option key={tz.value} value={tz.value}>
                                  {tz.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex justify-end border-t border-white/[0.08] pt-4">
                            <button
                              type="button"
                              onClick={handleNextFromStep1}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white"
                            >
                              <span>Continue to Experience</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* ================= STEP 2: EXPERIENCE ================= */}
                      {step === 2 && (
                        <motion.div
                          key="step-2"
                          initial={{ opacity: 0, x: stepDirection * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -24 }}
                          transition={{ duration: 0.22, ease: AAA_EASE }}
                          className="space-y-4"
                        >
                          <div>
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <label className="text-xs font-medium text-slate-300">
                                Previous Moderation / Server Experience *
                              </label>
                              {!noPriorExperience && (
                                <span
                                  className={`font-mono-tech text-[10px] ${
                                    expCheck.valid
                                      ? "text-emerald-400"
                                      : "text-slate-500"
                                  }`}
                                >
                                  {expCheck.charCount}/25 chars •{" "}
                                  {expCheck.wordCount}/5 words
                                </span>
                              )}
                            </div>

                            <label className="mb-2.5 flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#05070D] px-3.5 py-2 text-xs text-slate-300">
                              <input
                                type="checkbox"
                                checked={noPriorExperience}
                                onChange={(e) =>
                                  setNoPriorExperience(e.target.checked)
                                }
                                className="h-4 w-4 accent-[#00D2FF]"
                              />
                              <span>
                                I am a first-time applicant with no prior staff
                                experience
                              </span>
                            </label>

                            {!noPriorExperience && (
                              <>
                                <textarea
                                  rows={3}
                                  value={experience}
                                  onBlur={() =>
                                    setTouched((p) => ({
                                      ...p,
                                      experience: true,
                                    }))
                                  }
                                  onChange={(e) =>
                                    setExperience(e.target.value)
                                  }
                                  placeholder="List previous Minecraft networks, Discord servers, or relevant projects you helped run..."
                                  className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                                />
                                {touched.experience && !expCheck.valid && (
                                  <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    <span>{expCheck.error}</span>
                                  </p>
                                )}
                              </>
                            )}
                          </div>

                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <label className="text-xs font-medium text-slate-300">
                                Portfolio / GitHub / Channel URL{" "}
                                {selectedRole.needsPortfolio
                                  ? "*"
                                  : "(Optional)"}
                              </label>
                              {portfolioUrl.trim().length > 0 &&
                                portfolioCheck.valid && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                )}
                            </div>
                            <input
                              type="url"
                              required={Boolean(selectedRole.needsPortfolio)}
                              value={portfolioUrl}
                              onBlur={() =>
                                setTouched((p) => ({
                                  ...p,
                                  portfolioUrl: true,
                                }))
                              }
                              onChange={(e) => setPortfolioUrl(e.target.value)}
                              placeholder="https://github.com/... or https://youtube.com/@..."
                              className="min-h-[44px] w-full rounded-lg border border-white/[0.1] bg-[#05070D] px-3.5 py-2.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                            />
                            {touched.portfolioUrl && !portfolioCheck.valid && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>{portfolioCheck.error}</span>
                              </p>
                            )}
                          </div>

                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <label className="text-xs font-medium text-slate-300">
                                Why Krypton Network? *
                              </label>
                              <span
                                className={`font-mono-tech text-[10px] ${
                                  whyCheck.valid
                                    ? "text-emerald-400"
                                    : "text-slate-500"
                                }`}
                              >
                                {whyCheck.charCount}/80 chars •{" "}
                                {whyCheck.wordCount}/15 words
                              </span>
                            </div>
                            <textarea
                              rows={4}
                              required
                              value={whyKrypton}
                              onBlur={() =>
                                setTouched((p) => ({ ...p, whyKrypton: true }))
                              }
                              onChange={(e) => setWhyKrypton(e.target.value)}
                              placeholder={`Explain why you want to join Krypton Network as ${selectedRole.title} and how you will help our players...`}
                              className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                            />
                            {touched.whyKrypton && !whyCheck.valid && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>{whyCheck.error}</span>
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                            <button
                              type="button"
                              onClick={() => goBackToStep(1)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                              <span>Back</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleNextFromStep2}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-5 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white"
                            >
                              <span>Continue to Scenario</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* ================= STEP 3: SCENARIO ================= */}
                      {step === 3 && (
                        <motion.div
                          key="step-3"
                          initial={{ opacity: 0, x: stepDirection * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -24 }}
                          transition={{ duration: 0.22, ease: AAA_EASE }}
                          className="space-y-4"
                        >
                          <div className="rounded-xl border border-white/[0.09] bg-[#05070D] p-4">
                            <p
                              className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest"
                              style={{ color: selectedRole.accent }}
                            >
                              Role Scenario — {selectedRole.title}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                              {selectedRole.scenarioPrompt}
                            </p>
                          </div>

                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <label className="text-xs font-medium text-slate-300">
                                Your Step-by-Step Response *
                              </label>
                              <span
                                className={`font-mono-tech text-[10px] ${
                                  scenarioCheck.valid
                                    ? "text-emerald-400"
                                    : "text-slate-500"
                                }`}
                              >
                                {scenarioCheck.charCount}/100 chars •{" "}
                                {scenarioCheck.wordCount}/18 words
                              </span>
                            </div>
                            <textarea
                              rows={5}
                              required
                              value={scenarioAnswer}
                              onBlur={() =>
                                setTouched((p) => ({
                                  ...p,
                                  scenarioAnswer: true,
                                }))
                              }
                              onChange={(e) =>
                                setScenarioAnswer(e.target.value)
                              }
                              placeholder="Walk us through the exact steps, commands, or verification checks you would take..."
                              className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#05070D] p-3.5 text-base text-[#F5F7FA] placeholder-slate-500 outline-none focus:border-[#00D2FF] sm:text-sm"
                            />
                            {touched.scenarioAnswer && !scenarioCheck.valid && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>{scenarioCheck.error}</span>
                              </p>
                            )}
                          </div>

                          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-white/[0.08] bg-[#05070D] p-3.5 text-xs leading-relaxed text-slate-300">
                            <input
                              type="checkbox"
                              checked={agreed}
                              onChange={(e) => setAgreed(e.target.checked)}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[#00D2FF]"
                            />
                            <span>
                              I confirm that all information in this application
                              is accurate, written in my own words, and that
                              asking staff to expedite review in DMs may result
                              in denial.
                            </span>
                          </label>

                          <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                            <button
                              type="button"
                              onClick={() => goBackToStep(2)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                              <span>Back</span>
                            </button>

                            <MagneticButton>
                              <button
                                type="submit"
                                disabled={submitting || !step3Valid}
                                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-6 py-2.5 font-display text-xs font-bold text-[#05070D] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Send className="h-3.5 w-3.5" />
                                <span>
                                  {submitting
                                    ? "Submitting..."
                                    : "Submit Application"}
                                </span>
                              </button>
                            </MagneticButton>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
