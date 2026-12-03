"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface McAvatarProps {
  username: string;
  customAvatarUrl?: string | null;
  size?: number;
  variant?: "avatar" | "body";
  className?: string;
}

const MONOGRAM_GRADIENTS = [
  "linear-gradient(135deg, #00D2FF 0%, #3B82F6 100%)",
  "linear-gradient(135deg, #8B5CF6 0%, #E83BF5 100%)",
  "linear-gradient(135deg, #10B981 0%, #059669 100%)",
  "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
  "linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)",
];

function pickGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return MONOGRAM_GRADIENTS[hash % MONOGRAM_GRADIENTS.length];
}

export function McAvatar({
  username,
  customAvatarUrl,
  size = 40,
  variant = "avatar",
  className = "",
}: McAvatarProps) {
  const cleanIgn = useMemo(() => {
    const raw = (username || "Steve").trim();
    const valid = raw.replace(/[^a-zA-Z0-9_]/g, "");
    return valid.length >= 2 ? valid.slice(0, 16) : "Steve";
  }, [username]);

  const initials = useMemo(() => {
    const raw = (username || "KP").trim();
    return raw.slice(0, 2).toUpperCase() || "KP";
  }, [username]);

  const sources = useMemo(() => {
    if (variant === "body") {
      const bodySize = Math.max(80, Math.round(size * 1.4));
      return [
        `https://mc-heads.net/body/${encodeURIComponent(cleanIgn)}/${bodySize}`,
        `https://minotar.net/armor/body/${encodeURIComponent(cleanIgn)}/${bodySize}.png`,
        `https://mc-heads.net/body/MHF_Steve/${bodySize}`,
      ];
    }

    const list: string[] = [];
    if (customAvatarUrl) {
      list.push(customAvatarUrl);
    }
    const px = Math.max(48, Math.min(128, Math.round(size * 2)));
    list.push(
      `https://minotar.net/helm/${encodeURIComponent(cleanIgn)}/${px}.png`,
      `https://mc-heads.net/avatar/${encodeURIComponent(cleanIgn)}/${px}`
    );
    return list;
  }, [cleanIgn, customAvatarUrl, size, variant]);

  const [sourceIndex, setSourceIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setSourceIndex(0);
    setLoaded(false);
  }, [sources]);

  const currentSrc = sources[sourceIndex] ?? null;
  const isCustomPhoto = Boolean(customAvatarUrl && sourceIndex === 0 && variant === "avatar");

  // Guard against pre-hydration image load or error events
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !currentSrc) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setSourceIndex((prev) => prev + 1);
      }
    }
  }, [currentSrc]);

  const advanceFallback = () => {
    setLoaded(false);
    setSourceIndex((prev) => prev + 1);
  };

  if (variant === "body") {
    const bodyHeight = Math.round(size * 2.1);
    return (
      <div
        style={{ width: size, height: bodyHeight }}
        className={`relative flex shrink-0 items-center justify-center select-none ${className}`}
      >
        {!loaded && (
          <div
            style={{ background: pickGradient(cleanIgn) }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 font-mono-tech text-sm font-bold text-white shadow-lg"
          >
            {initials}
          </div>
        )}
        {currentSrc && (
          <img
            ref={imgRef}
            src={currentSrc}
            alt={`${cleanIgn} Minecraft skin`}
            width={size}
            height={bodyHeight}
            onLoad={() => setLoaded(true)}
            onError={advanceFallback}
            className={`mc-pixelated h-full w-full object-contain transition-opacity duration-200 ${
              loaded ? "opacity-100" : "pointer-events-none absolute inset-0 opacity-0"
            }`}
          />
        )}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-lg border border-white/12 bg-[#0B0F1C] select-none ${className}`}
      title={username || cleanIgn}
    >
      {/* Crisp Neon-Gradient Monogram Avatar Base — guarantees zero broken-image icon */}
      <div
        aria-hidden={loaded}
        style={{
          background: pickGradient(username || cleanIgn),
          fontSize: Math.max(10, Math.round(size * 0.36)),
        }}
        className={`absolute inset-0 flex items-center justify-center font-mono-tech font-bold tracking-tight text-white transition-opacity duration-150 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      >
        {initials}
      </div>

      {currentSrc && (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={`${username || cleanIgn} avatar`}
          width={size}
          height={size}
          onLoad={() => setLoaded(true)}
          onError={advanceFallback}
          className={`h-full w-full transition-opacity duration-150 ${
            isCustomPhoto ? "object-cover" : "mc-pixelated object-cover"
          } ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
