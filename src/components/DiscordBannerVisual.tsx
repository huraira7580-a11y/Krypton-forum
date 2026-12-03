"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/BrandLogo";

const BANNER_CANDIDATES = [
  "/banner.gif",
  "/krypton-welcome-banner.gif",
  "/banner.png",
  "/krypton-welcome-banner.png",
];

const BANNER_MODES = [
  { label: "SURVIVAL", color: "#2BFF88" },
  { label: "LIFESTEAL", color: "#DC2626" },
  { label: "BEDWARS", color: "#FB923C" },
  { label: "SKYWARS", color: "#FFD43B" },
];

export function DiscordBannerVisual() {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const currentSrc =
    candidateIdx < BANNER_CANDIDATES.length
      ? BANNER_CANDIDATES[candidateIdx]
      : null;

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !currentSrc) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setCandidateIdx((i) => i + 1);
      }
    }
  }, [currentSrc]);

  const handleError = () => {
    setLoaded(false);
    setCandidateIdx((i) => i + 1);
  };

  return (
    <div className="relative aspect-[16/5.6] min-h-[185px] w-full overflow-hidden rounded-xl bg-[#05070D]">
      {/* Live Animated Neon Cosmic Krypton Welcome Banner (Always intact underneath; visible whenever static file is loading or absent) */}
      <div
        aria-hidden={loaded}
        className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-4 py-5 text-center transition-opacity duration-300 ${
          loaded ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 70% at 50% 45%, rgba(139,92,246,0.28) 0%, rgba(0,210,255,0.12) 45%, #05070D 85%)",
          }}
        />
        <div className="hero-perspective-grid pointer-events-none absolute inset-x-[-20%] bottom-[-35%] h-[85%] opacity-75" />

        {/* Corner Neon Brackets */}
        <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-[#00D2FF]/80" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#00D2FF]/80" />

        {/* Flanking Orbital Logos */}
        <div className="pointer-events-none absolute -left-3 top-1/2 hidden -translate-y-1/2 opacity-80 sm:block">
          <div className="animate-orbit-slow">
            <BrandLogo size={78} />
          </div>
        </div>
        <div className="pointer-events-none absolute -right-3 top-1/2 hidden -translate-y-1/2 opacity-80 sm:block">
          <div className="animate-orbit-reverse">
            <BrandLogo size={78} />
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.34em] text-slate-300">
            KRYPTON NETWORK
          </p>
          <p
            className="display-heading mt-0.5 text-2xl font-extrabold tracking-wide sm:text-3xl"
            style={{
              background: "linear-gradient(90deg, #00D2FF, #E83BF5)",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            WELCOME
          </p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#00D2FF]/50 bg-[#070B18]/90 px-4 py-1 font-mono-tech text-xs font-bold text-[#F5F7FA] shadow-[0_0_20px_rgba(0,210,255,0.25)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E83BF5]" />
            {siteConfig.serverIp}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {BANNER_MODES.map((m) => (
              <span
                key={m.label}
                style={{
                  color: m.color,
                  borderColor: `${m.color}66`,
                  backgroundColor: `${m.color}14`,
                }}
                className="rounded-md border px-2 py-0.5 font-mono-tech text-[9px] font-bold tracking-wider"
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Plain <img> tag so /banner.gif animation frames NEVER freeze */}
      {currentSrc && (
        <img
          ref={imgRef}
          src={currentSrc}
          alt="Krypton Network Welcome Banner"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={`relative z-10 h-full w-full object-cover transition-all duration-500 group-hover/spot:scale-[1.03] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
