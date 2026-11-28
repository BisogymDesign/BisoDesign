"use client";

import { useEffect, useRef } from "react";
import { useSeason } from "./useSeason";

/**
 * Festive snowfall: three depth layers (soft bokeh flakes in front, crisp ones behind),
 * gentle wind gusts, golden glints, and flakes that drift away from the cursor.
 * Runs only during the festive season, pauses when the tab is hidden and stays off for
 * visitors who prefer reduced motion.
 */
type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; depth: number; gold: boolean; vx: number };

export default function Snowfall() {
  const { festive } = useSeason();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!festive) return;
    // Visitors who turned animations off still get a festive (but completely still) dusting of snow.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;
    let t = 0;
    const mouse = { x: -9999, y: -9999 };

    const make = (anyY: boolean): Flake => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : -20,
        r: 0.8 + depth * depth * 3.6,
        vy: 18 + depth * 46,
        sway: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        depth,
        gold: Math.random() < 0.07,
        vx: 0,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(160, (w * h) / 9000));
      flakes = Array.from({ length: target }, () => make(true));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      const wind = Math.sin(t * 0.25) * 14 + Math.sin(t * 0.9) * 5; // slow gusts
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        // cursor pushes nearby flakes aside
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120 && d2 > 1) {
          const push = (1 - Math.sqrt(d2) / 120) * 260 * dt;
          f.vx += (dx / Math.sqrt(d2)) * push;
        }
        f.vx *= 0.94;
        f.y += f.vy * dt;
        f.x += (wind * (0.4 + f.depth) + Math.sin(t * 1.2 + f.phase) * f.sway) * dt + f.vx * dt * 6;
        if (f.y > h + 10 || f.x < -30 || f.x > w + 30) Object.assign(f, make(false), { x: Math.random() * w });

        const alpha = 0.35 + f.depth * 0.5;
        if (f.depth > 0.82) {
          // soft out-of-focus flakes close to the viewer
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.6);
          g.addColorStop(0, `rgba(255,255,255,${alpha * 0.55})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.gold) {
          const tw = 0.5 + 0.5 * Math.sin(t * 4 + f.phase);
          ctx.fillStyle = `rgba(253, 214, 130, ${0.4 + tw * 0.5})`;
          ctx.shadowColor = "rgba(253, 200, 100, 0.9)";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };

    if (still) {
      const drawStill = () => {
        resize();
        flakes = flakes.filter((_, i) => i % 2 === 0); // a lighter dusting
        frame(0); // one frame, no animation loop
        cancelAnimationFrame(raf);
      };
      drawStill();
      window.addEventListener("resize", drawStill);
      return () => window.removeEventListener("resize", drawStill);
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [festive]);

  if (!festive) return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40" />;
}
