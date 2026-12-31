"use client";

import { useEffect, useRef } from "react";
import { sfx } from "@/lib/sfx";

export interface ShhhIntroProps {
  onComplete: () => void;
}

const STAR_POSITIONS = [
  { left: "7%", top: "14%", size: 2, opacity: 0.7 },
  { left: "16%", top: "30%", size: 3, opacity: 0.85 },
  { left: "25%", top: "10%", size: 2, opacity: 0.5 },
  { left: "38%", top: "18%", size: 2, opacity: 0.7 },
  { left: "53%", top: "9%", size: 3, opacity: 0.65 },
  { left: "68%", top: "15%", size: 2, opacity: 0.8 },
  { left: "81%", top: "24%", size: 3, opacity: 0.9 },
  { left: "91%", top: "12%", size: 2, opacity: 0.6 },
  { left: "11%", top: "76%", size: 2, opacity: 0.6 },
  { left: "23%", top: "88%", size: 3, opacity: 0.8 },
  { left: "46%", top: "84%", size: 2, opacity: 0.55 },
  { left: "74%", top: "82%", size: 3, opacity: 0.75 },
  { left: "88%", top: "74%", size: 2, opacity: 0.65 },
];

export function ShhhIntro({ onComplete }: ShhhIntroProps) {
  const completedRef = useRef(false);

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const audio = sfx as typeof sfx & { playShhh?: () => void };
    audio.playShhh?.();

    const timer = window.setTimeout(() => {
      triggerComplete();
    }, 2200);

    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#040711] px-4 text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Shhh intro"
      onClick={triggerComplete}
    >
      {/* Starfield backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {STAR_POSITIONS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* Dramatic Radial Burst Behind Crewmate */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-85 sm:h-[680px] sm:w-[680px]"
        aria-hidden="true"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.16) 0deg 8deg, transparent 8deg 20deg)",
          maskImage: "radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 72%)",
        }}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-96 sm:w-96"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle, rgba(248,250,252,0.28) 0%, rgba(56,232,255,0.14) 38%, transparent 70%)",
        }}
      />

      {/* Center Crewmate Silhouette in "Shhh!" Pose */}
      <div className="relative z-10 flex flex-col items-center">
        <svg
          width="210"
          height="245"
          viewBox="0 0 180 210"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-36 w-32 drop-shadow-[0_14px_34px_rgba(0,0,0,0.85)] sm:h-[240px] sm:w-[210px]"
        >
          {/* Backpack */}
          <rect
            x="18"
            y="72"
            width="32"
            height="76"
            rx="14"
            fill="#cbd5e1"
            stroke="#090d16"
            strokeWidth="8"
          />
          <rect x="23" y="104" width="22" height="38" rx="8" fill="#090d16" fillOpacity="0.18" />

          {/* Main Bean Body */}
          <path
            d="M46 78 C46 32, 70 18, 96 18 C124 18, 148 32, 148 78 L148 168 C148 180, 138 188, 126 188 C115 188, 108 180, 108 168 L108 156 L88 156 L88 168 C88 180, 80 188, 69 188 C57 188, 46 180, 46 168 Z"
            fill="#e2e8f0"
            stroke="#090d16"
            strokeWidth="8"
            strokeLinejoin="round"
          />

          {/* Lower Body Shading */}
          <path
            d="M51 120 C62 140, 102 146, 143 132 L143 166 C143 176, 135 183, 126 183 C117 183, 112 177, 112 166 L112 151 L84 151 L84 166 C84 177, 77 183, 69 183 C59 183, 51 176, 51 166 Z"
            fill="#94a3b8"
            fillOpacity="0.45"
          />

          {/* Visor */}
          <rect
            x="78"
            y="46"
            width="74"
            height="44"
            rx="21"
            fill="#93e2ff"
            stroke="#090d16"
            strokeWidth="7.5"
          />
          <path
            d="M84 68 C96 78, 128 78, 146 66 C146 78, 134 85, 116 85 C96 85, 84 78, 84 68 Z"
            fill="#4ea4cc"
          />
          <ellipse cx="122" cy="57" rx="14" ry="5.5" fill="#ffffff" fillOpacity="0.9" />

          {/* Shhh! Hand + Raised Index Finger Over Visor */}
          <g>
            {/* Palm/Fist */}
            <rect
              x="92"
              y="102"
              width="34"
              height="30"
              rx="13"
              fill="#f1f5f9"
              stroke="#090d16"
              strokeWidth="6.5"
            />
            {/* Curled fingers */}
            <path
              d="M112 110 H125 M112 119 H124"
              stroke="#090d16"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Extended Index Finger pressing against visor */}
            <rect
              x="101"
              y="62"
              width="15"
              height="48"
              rx="7.5"
              fill="#f8fafc"
              stroke="#090d16"
              strokeWidth="6"
            />
          </g>
        </svg>

        {/* Bold "Shhh!" Title */}
        <h1 className="mt-1 font-display text-5xl font-black tracking-tight text-white italic au-text-outline sm:mt-2 sm:text-8xl">
          Shhh!
        </h1>
      </div>

      {/* Bottom Tap to Continue */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerComplete();
        }}
        className="hud-pulse relative z-10 mt-3 rounded-full border border-white/20 bg-white/10 px-5 py-1.5 font-mono text-[11px] font-bold tracking-[0.24em] text-slate-200 uppercase backdrop-blur-sm transition hover:bg-white/20 sm:mt-8 sm:py-2 sm:text-xs"
      >
        TAP TO CONTINUE
      </button>
    </div>
  );
}
