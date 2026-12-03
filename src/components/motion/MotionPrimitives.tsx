"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";

export const AAA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useFinePointer(): boolean {
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return finePointer;
}

/* ============================================================================
   1. MAGNETIC BUTTON (Physics cursor pull max ±6px + tactile tap + sheen sweep)
============================================================================ */
interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  maxPull?: number;
  strength?: number;
  sheen?: boolean;
  onClick?: () => void;
}

export function MagneticButton({
  children,
  className = "",
  maxPull = 6,
  strength = 0.22,
  sheen = true,
  onClick,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const finePointer = useFinePointer();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 350, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 350, damping: 20, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!finePointer) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const rawY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-maxPull, Math.min(maxPull, rawX)));
    y.set(Math.max(-maxPull, Math.min(maxPull, rawY)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={finePointer ? handleMove : undefined}
      onMouseLeave={finePointer ? handleLeave : undefined}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      style={finePointer ? { x: springX, y: springY } : undefined}
      className={`group/mag relative inline-block active:scale-[0.98] ${className}`}
    >
      {children}
      {sheen && finePointer && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-500 group-hover/mag:left-[130%] group-hover/mag:opacity-100" />
        </span>
      )}
    </motion.div>
  );
}

/* ============================================================================
   2. SPOTLIGHT CARD (280px radial border & surface glow + optional ±4° 3D tilt)
============================================================================ */
interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  accent?: string;
  tilt?: boolean;
  lift?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function SpotlightCard({
  children,
  className = "",
  accent = "#00D2FF",
  tilt = false,
  lift = true,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const finePointer = useFinePointer();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const [hovered, setHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const rotateX = useSpring(rotateXRaw, { stiffness: 280, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 280, damping: 24 });

  const borderGlow = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${accent}52, transparent 62%)`;
  const surfaceGlow = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${accent}14, transparent 68%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!finePointer) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);

    if (tilt) {
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      rotateXRaw.set(ny * -8); // max ±4deg
      rotateYRaw.set(nx * 8);
    }
  };

  const handleEnter = () => {
    if (finePointer) setHovered(true);
    onMouseEnter?.();
  };

  const handleLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    onMouseLeave?.();
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={finePointer ? handleMove : undefined}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={onClick}
      whileHover={finePointer && lift ? { y: -4 } : undefined}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      transition={{ duration: 0.24, ease: AAA_EASE }}
      style={
        finePointer && tilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
            }
          : undefined
      }
      className={`group/spot relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090C16]/88 backdrop-blur-xl transition-colors duration-300 hover:border-white/[0.16] ${
        onClick ? "active:scale-[0.985]" : ""
      } ${className}`}
    >
      {finePointer && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: borderGlow,
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1px] rounded-[15px] bg-[#090C16]/94"
      />
      {finePointer && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: surfaceGlow,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/* ============================================================================
   3. SCROLL REVEAL (Blur-to-sharp fade + subtle Y translation)
============================================================================ */
interface ScrollRevealProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 24,
  className = "",
  ...rest
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.58, delay, ease: AAA_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
   4. STAGGER CONTAINER & STAGGER ITEM
============================================================================ */
export function StaggerContainer({
  children,
  className = "",
  stagger = 0.06,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, filter: "blur(4px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { duration: 0.46, ease: AAA_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
   5. ANIMATED COUNTER (Smooth cubic roll-up when entering viewport)
============================================================================ */
interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  compactK?: boolean;
  durationMs?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  compactK = false,
  durationMs = 1150,
  className = "",
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(spanRef, { once: true, amount: 0.3 });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setCurrent(value * eased);
      if (t < 1) {
        raf = requestAnimationFrame(animate);
      } else {
        setCurrent(value);
      }
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, durationMs]);

  const rounded = Math.round(current);
  const formatted = compactK
    ? rounded >= 1000
      ? `${Math.round(rounded / 1000)}K`
      : rounded.toLocaleString("en-US")
    : rounded.toLocaleString("en-US");

  return (
    <span ref={spanRef} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ============================================================================
   6. PAGE TRANSITION (Desktop-app fluid route mount transition)
============================================================================ */
export function PageTransition({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: AAA_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
