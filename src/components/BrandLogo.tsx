"use client";

import { useState } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
  floatingGlow?: boolean;
}

export function BrandLogo({
  size = 36,
  className = "",
  floatingGlow = true,
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`select-none ${
          floatingGlow
            ? "drop-shadow-[0_0_24px_rgba(0,210,255,0.4)]"
            : ""
        } ${className}`}
        aria-label="Krypton Network Emblem"
      >
        <circle cx="38" cy="39" r="24" stroke="#00D2FF" strokeWidth="8" />
        <circle cx="62" cy="39" r="24" stroke="#8B5CF6" strokeWidth="8" />
        <circle cx="50" cy="61" r="24" stroke="#E83BF5" strokeWidth="8" />
      </svg>
    );
  }

  return (
    <img
      src="/logo-transparent.png"
      alt="Krypton Network"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={`select-none object-contain ${
        floatingGlow
          ? "drop-shadow-[0_0_30px_rgba(0,210,255,0.45)]"
          : ""
      } ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
