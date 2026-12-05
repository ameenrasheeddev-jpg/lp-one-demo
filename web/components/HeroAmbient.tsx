"use client";

// Phones: a soft, blurred copy of the hero video fills the background behind the framed video.
// It paints the playing video into a tiny canvas a few times a second (no second download or decode);
// CSS scales it up and blurs it. Off on larger screens and for people who ask for reduced motion.
import { useEffect, useRef } from "react";

export default function HeroAmbient() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const phone = window.matchMedia("(max-width: 700px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ctx) return;
    let raf = 0, last = 0;
    const paint = (t: number) => {
      raf = requestAnimationFrame(paint);
      if (!phone.matches || document.hidden || t - last < 90) return; // ~11 fps is plenty for a blur
      last = t;
      const v = document.querySelector<HTMLVideoElement>("#heroVideo video.is-on");
      if (v && v.readyState >= 2) {
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        canvas.classList.add("is-on");
        if (reduce) cancelAnimationFrame(raf); // one still frame only
      }
    };
    raf = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="hero__ambient" width={48} height={36} aria-hidden="true" />;
}
