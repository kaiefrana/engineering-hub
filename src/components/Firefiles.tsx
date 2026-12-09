"use client";
import { useEffect, useRef } from "react";

export default function Fireflies() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    let W = window.innerWidth, H = window.innerHeight, raf = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const bugs = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.28,
      phase: i * 1.37,
      speed: 0.9 + Math.random() * 1.1,
      size: 1.4 + Math.random() * 1.2,
    }));

    const start = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);

      bugs.forEach((b) => {
        b.x += b.vx + Math.sin(t * 0.7 + b.phase) * 0.18;
        b.y += b.vy + Math.cos(t * 0.6 + b.phase) * 0.15;
        if (b.x < -10) b.x = W + 10;
        if (b.x > W + 10) b.x = -10;
        if (b.y < -10) b.y = H + 10;
        if (b.y > H + 10) b.y = -10;

        const blink = Math.pow(Math.max(0, Math.sin(t * b.speed + b.phase)), 2.4);
        if (blink < 0.02) return;

        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size * 6.5);
        g.addColorStop(0, `rgba(218, 255, 168, ${0.75 * blink})`);
        g.addColorStop(0.4, `rgba(168, 235, 108, ${0.28 * blink})`);
        g.addColorStop(1, "rgba(168, 235, 108, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(242, 255, 220, ${0.9 * blink})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}
    />
  );
}
