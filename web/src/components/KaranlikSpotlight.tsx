"use client";

import { useEffect, useRef } from "react";

/**
 * Yalnızca karanlık modda (html.dark) ve fareli masaüstü cihazlarda çalışan,
 * imleci 60fps akıcılıkla takip eden dengeli radyal spotlight efekti.
 */
export function KaranlikSpotlight() {
  const katmanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = katmanRef.current;
    if (!el) return;

    const inceImlec = window.matchMedia("(pointer: fine)").matches;
    const azaltilmisHareket = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!inceImlec || azaltilmisHareket) return;

    let rafId = 0;
    let sonX = 0;
    let sonY = 0;
    let gorunur = false;

    const guncelle = () => {
      rafId = 0;
      el.style.setProperty("--spot-x", `${sonX}px`);
      el.style.setProperty("--spot-y", `${sonY}px`);
      if (!gorunur) {
        gorunur = true;
        el.style.opacity = "1";
      }
    };

    const hareket = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sonX = e.clientX;
      sonY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(guncelle);
      }
    };

    const ayrildi = () => {
      gorunur = false;
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", hareket, { passive: true });
    document.documentElement.addEventListener("mouseleave", ayrildi);

    return () => {
      window.removeEventListener("pointermove", hareket);
      document.documentElement.removeEventListener("mouseleave", ayrildi);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={katmanRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden dark:block opacity-0 transition-opacity duration-300 yazdirma-gizle"
      style={{
        background:
          "radial-gradient(180px circle at var(--spot-x, 50vw) var(--spot-y, 50vh), rgba(59, 130, 246, 0.19), rgba(59, 130, 246, 0.06) 48%, transparent 74%)",
      }}
    />
  );
}
