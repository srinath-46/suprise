"use client";

import { Eye, RotateCcw } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";

interface VictoryFinaleProps {
  onExploreScene: () => void;
  onReplay: () => void;
}

export function VictoryFinale({ onExploreScene, onReplay }: VictoryFinaleProps) {
  const { newYearLetter, crewmateName } = MISSION_CONFIG;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Victory 2027 Finale"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#030712]/90 p-4 backdrop-blur-sm"
    >
      {/* Radial Blue/Cyan Light-Beam Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 50% 24%, rgba(56, 232, 255, 0.35) 0%, rgba(37, 99, 235, 0.18) 32%, rgba(3, 7, 18, 0.96) 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          background:
            "conic-gradient(from 0deg at 50% 24%, transparent 0deg, rgba(56,232,255,0.45) 18deg, transparent 36deg, transparent 90deg, rgba(56,232,255,0.35) 108deg, transparent 126deg, transparent 180deg, rgba(56,232,255,0.45) 198deg, transparent 216deg, transparent 270deg, rgba(56,232,255,0.35) 288deg, transparent 306deg)",
        }}
      />

      <div className="relative z-10 my-auto w-full max-w-xl rounded-3xl border-4 border-[#38e8ff]/70 bg-[#0b1324]/92 p-5 shadow-[0_0_80px_rgba(56,232,255,0.28)] sm:p-7">
        {/* Iconic Among Us VICTORY Header */}
        <div className="mb-5 text-center">
          <div
            className="font-display text-5xl font-black tracking-[0.14em] text-white sm:text-6xl"
            style={{
              textShadow:
                "0 0 18px rgba(56, 232, 255, 0.9), 0 4px 0 #0284c7, -2px -2px 0 #0ea5e9, 2px -2px 0 #0ea5e9, -2px 2px 0 #0ea5e9, 2px 2px 0 #0ea5e9",
            }}
          >
            VICTORY
          </div>
          <div className="mt-2 inline-block rounded-full border border-[#38e8ff]/50 bg-cyan-500/15 px-4 py-1 font-mono text-xs font-bold tracking-widest text-[#38e8ff]">
            CREWMATES WIN 2027
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {newYearLetter.headline}
          </h1>
          <p className="mt-1 font-mono text-xs font-semibold text-[#f5c451]">
            FOR: {crewmateName.toUpperCase()}
          </p>
        </div>

        {/* Heartfelt New Year 2027 Letter */}
        <div className="space-y-3 rounded-2xl border-2 border-cyan-500/30 bg-[#070d1b]/90 p-5 text-sm leading-relaxed text-slate-200 sm:text-base">
          {newYearLetter.paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
          <p className="pt-2 text-right font-display font-semibold text-[#38e8ff]">
            {newYearLetter.signOff}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onExploreScene}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#38e8ff] bg-[#38e8ff]/20 px-4 font-mono text-sm font-bold text-[#38e8ff] transition hover:bg-[#38e8ff]/30"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            VIEW SHIP
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-slate-500 bg-slate-800/85 px-5 font-mono text-sm font-bold text-slate-100 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            PLAY AGAIN
          </button>
        </div>
      </div>
    </div>
  );
}
