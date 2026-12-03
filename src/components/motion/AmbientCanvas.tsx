"use client";

import { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  tint: string;
}

export function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      tx: width * 0.5,
      ty: height * 0.35,
    };

    const tints = [
      "rgba(245,247,250,",
      "rgba(0,210,255,",
      "rgba(139,92,246,",
      "rgba(232,59,245,",
    ];

    const count = prefersReduced
      ? 28
      : Math.min(78, Math.max(36, Math.floor((width * height) / 24000)));

    const particles: StarParticle[] = Array.from({ length: count }, () => {
      const z = Math.random() * 0.85 + 0.15;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        vx: (Math.random() - 0.5) * 0.12 * z,
        vy: -(Math.random() * 0.14 + 0.03) * z,
        size: z * 1.55 + 0.35,
        alpha: Math.random() * 0.38 + 0.08,
        phase: Math.random() * Math.PI * 2,
        tint: tints[Math.floor(Math.random() * tints.length)],
      };
    });

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onPointerMove = (e: MouseEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    };

    window.addEventListener("resize", onResize);
    if (!prefersReduced) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
    }

    let t = 0;
    const render = () => {
      t += 0.0045;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;

      ctx.clearRect(0, 0, width, height);

      // Slow-drifting volumetric obsidian/cyan/violet light orbs
      const orb1X =
        width * 0.25 +
        Math.sin(t) * width * 0.06 +
        (pointer.x / width - 0.5) * 32;
      const orb1Y =
        height * 0.18 +
        Math.cos(t * 0.85) * height * 0.05 +
        (pointer.y / height - 0.5) * 24;

      const g1 = ctx.createRadialGradient(
        orb1X,
        orb1Y,
        0,
        orb1X,
        orb1Y,
        Math.max(width, height) * 0.52
      );
      g1.addColorStop(0, "rgba(0, 210, 255, 0.065)");
      g1.addColorStop(0.55, "rgba(139, 92, 246, 0.028)");
      g1.addColorStop(1, "rgba(5, 7, 13, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const orb2X =
        width * 0.76 +
        Math.cos(t * 0.72) * width * 0.055 -
        (pointer.x / width - 0.5) * 28;
      const orb2Y =
        height * 0.34 +
        Math.sin(t * 0.92) * height * 0.06 -
        (pointer.y / height - 0.5) * 20;

      const g2 = ctx.createRadialGradient(
        orb2X,
        orb2Y,
        0,
        orb2X,
        orb2Y,
        Math.max(width, height) * 0.48
      );
      g2.addColorStop(0, "rgba(139, 92, 246, 0.072)");
      g2.addColorStop(0.5, "rgba(232, 59, 245, 0.028)");
      g2.addColorStop(1, "rgba(5, 7, 13, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Parallax starfield dust
      const parX = (pointer.x / width - 0.5) * 26;
      const parY = (pointer.y / height - 0.5) * 18;

      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -8) {
            p.y = height + 8;
            p.x = Math.random() * width;
          }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }

        const twinkle = 0.7 + 0.3 * Math.sin(t * 3.5 + p.phase);
        const px = p.x - parX * p.z;
        const py = p.y - parY * p.z;
        ctx.fillStyle = `${p.tint}${(p.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onPointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#05070D]"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="dot-matrix-overlay absolute inset-0 opacity-65" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 92% 62% at 50% 0%, transparent 42%, rgba(5,7,13,0.78) 100%)",
        }}
      />
    </div>
  );
}
