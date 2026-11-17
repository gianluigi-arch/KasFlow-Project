"use client";

import React, { useEffect, useRef } from "react";
import TopographyWallpaper from "./TopographyWallpaper";

export default function AmbientWallpaper() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (rafId.current) return;
      rafId.current = requestAnimationFrame(() => {
        if (containerRef.current) {
          const x = `${e.clientX}px`;
          const y = `${e.clientY}px`;
          containerRef.current.style.setProperty("--mouse-x", x);
          containerRef.current.style.setProperty("--mouse-y", y);
        }
        rafId.current = null;
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none bg-[#09090b]"
      style={{
        ["--mouse-x" as string]: "50vw",
        ["--mouse-y" as string]: "30vh",
      }}
    >
      {/* Interactive Topography & Cosmic Particles Canvas */}
      <TopographyWallpaper />

      {/* Architectural Grid */}
      <div className="absolute inset-0 bg-grid-architectural opacity-60" />

      {/* Subtle Aurora Mesh Orbs */}
      <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-emerald-500/10 blur-[100px] md:blur-[140px] animate-float-1 will-change-transform opacity-70" />
      <div className="absolute top-[30%] right-[-10%] w-[45vw] h-[45vw] max-w-[550px] max-h-[550px] rounded-full bg-teal-500/8 blur-[100px] md:blur-[140px] animate-float-2 will-change-transform opacity-60" />
      <div className="absolute bottom-[-15%] left-[20%] w-[55vw] h-[55vw] max-w-[650px] max-h-[650px] rounded-full bg-blue-600/6 blur-[100px] md:blur-[140px] animate-float-3 will-change-transform opacity-50" />

      {/* Scanning Light Beam */}
      <div className="absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent animate-beam-scan will-change-transform" />

      {/* Desktop Mouse Spotlight */}
      <div
        className="hidden md:block absolute inset-0 transition-opacity duration-300 pointer-events-none"
        style={{
          background:
            "radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(16, 185, 129, 0.05), transparent 80%)",
        }}
      />
    </div>
  );
}
