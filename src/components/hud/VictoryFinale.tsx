"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Heart, RotateCcw, Sparkles } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";
import { sfx } from "@/lib/sfx";

interface VictoryFinaleProps {
  onExploreScene: () => void;
  onReplay: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const FIREWORK_COLORS = ["#38e8ff", "#ec4899", "#f5c451", "#a855f7", "#4ade80", "#ffffff"];

function CrewmateDuo() {
  return (
    <div className="flex items-end justify-center gap-3">
      {/* Tobi (Blue) */}
      <svg width="56" height="64" viewBox="0 0 100 116" fill="none" aria-hidden="true" className="drop-shadow-[0_0_14px_rgba(59,130,246,0.5)]">
        <rect x="8" y="38" width="19" height="42" rx="8" fill="#2563eb" stroke="#0b0e14" strokeWidth="6" />
        <path d="M25 40 C25 16, 39 8, 55 8 C71 8, 85 16, 85 40 L85 90 C85 98, 78 103, 71 103 C64 103, 60 98, 60 90 L60 85 L49 85 L49 90 C49 98, 44 103, 37 103 C30 103, 25 98, 25 90 Z" fill="#3b82f6" stroke="#0b0e14" strokeWidth="6" strokeLinejoin="round" />
        <rect x="44" y="23" width="42" height="24" rx="11" fill="#93e2ff" stroke="#0b0e14" strokeWidth="5.5" />
        <ellipse cx="67" cy="29" rx="8" ry="3" fill="#ffffff" fillOpacity="0.88" />
      </svg>

      <Heart className="mb-5 h-6 w-6 animate-pulse fill-pink-400 text-pink-300" aria-hidden="true" />

      {/* Susshi (Rose) */}
      <svg width="56" height="64" viewBox="0 0 100 116" fill="none" aria-hidden="true" className="scale-x-[-1] drop-shadow-[0_0_14px_rgba(236,72,153,0.55)]">
        <rect x="8" y="38" width="19" height="42" rx="8" fill="#db2777" stroke="#0b0e14" strokeWidth="6" />
        <path d="M25 40 C25 16, 39 8, 55 8 C71 8, 85 16, 85 40 L85 90 C85 98, 78 103, 71 103 C64 103, 60 98, 60 90 L60 85 L49 85 L49 90 C49 98, 44 103, 37 103 C30 103, 25 98, 25 90 Z" fill="#ec4899" stroke="#0b0e14" strokeWidth="6" strokeLinejoin="round" />
        <rect x="44" y="23" width="42" height="24" rx="11" fill="#93e2ff" stroke="#0b0e14" strokeWidth="5.5" />
        <ellipse cx="67" cy="29" rx="8" ry="3" fill="#ffffff" fillOpacity="0.88" />
      </svg>
    </div>
  );
}

export function VictoryFinale({ onExploreScene, onReplay }: VictoryFinaleProps) {
  const { newYearLetter, crewmateName } = MISSION_CONFIG;
  const [stage, setStage] = useState<"victory" | "envelope" | "letter">("victory");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FireworkParticle[]>([]);

  const spawnBurst = (cx: number, cy: number) => {
    const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2 + Math.random() * 0.15;
      const speed = 70 + Math.random() * 190;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: i % 4 === 0 ? "#ffffff" : color,
        size: 1.8 + Math.random() * 2.4,
      });
    }
  };

  useEffect(() => {
    if (stage === "victory") {
      const t = setTimeout(() => setStage("envelope"), 2400);
      return () => clearTimeout(t);
    }
  }, [stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initial celebratory bursts
    spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.28);
    spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.25);

    let rafId = 0;
    let last = performance.now();
    let burstTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      burstTimer += dt;

      if (burstTimer > 1.05) {
        burstTimer = 0;
        spawnBurst(
          canvas.width * (0.15 + Math.random() * 0.7),
          canvas.height * (0.15 + Math.random() * 0.45)
        );
      }

      ctx.fillStyle = "rgba(3, 7, 18, 0.22)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vy += 95 * dt; // subtle gravity
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= dt * 0.72;
        if (p.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Victory 2027 Finale"
      onClick={(e) => spawnBurst(e.clientX, e.clientY)}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#030712]/95 p-4 backdrop-blur-sm select-none"
    >
      {/* Live Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      />
      <style>{`
        @keyframes photoWave {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-7px) rotate(2deg); }
        }
      `}</style>

      {stage === "victory" && (
        <div className="relative z-10 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
          <div
            className="font-display text-6xl font-black tracking-[0.14em] text-white sm:text-8xl"
            style={{
              textShadow:
                "0 0 24px rgba(56, 232, 255, 0.95), 0 5px 0 #0284c7, -3px -3px 0 #0ea5e9, 3px -3px 0 #0ea5e9, -3px 3px 0 #0ea5e9, 3px 3px 0 #0ea5e9",
            }}
          >
            VICTORY
          </div>
          <p className="mt-3 font-mono text-sm font-black tracking-[0.25em] text-[#f5c451] uppercase sm:text-base">
            CREWMATES WIN • 2027 UNLOCKED
          </p>
          <div className="mt-8">
            <CrewmateDuo />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sfx.playKeyBeep(760, 0.06);
              setStage("envelope");
            }}
            className="mt-6 rounded-xl border-2 border-cyan-300/60 bg-cyan-500/20 px-5 py-2 font-mono text-xs font-bold text-cyan-200 hover:bg-cyan-500/30"
          >
            OPEN SURPRISE →
          </button>
        </div>
      )}

      {stage === "envelope" && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 flex max-h-[94dvh] w-full max-w-md flex-col items-center overflow-y-auto rounded-3xl border-[4px] border-[#f5c451]/70 bg-gradient-to-b from-[#0f172a]/95 to-[#060b18]/95 p-4 text-center shadow-[0_0_70px_rgba(245,196,81,0.28)] sm:p-7"
        >
          <Sparkles className="h-7 w-7 animate-bounce text-[#f5c451] sm:h-10 sm:w-10" aria-hidden="true" />
          <p className="mt-2 font-mono text-[10px] font-bold tracking-[0.22em] text-pink-300 uppercase sm:mt-3 sm:text-xs">
            FINAL TRANSMISSION • FOR {crewmateName.toUpperCase()}
          </p>
          <h2 className="mt-1 font-display text-xl font-black text-white sm:mt-2 sm:text-3xl">
            Happy New Year 2027!
          </h2>
          <p className="mt-1 text-xs text-slate-300 sm:mt-2 sm:text-sm">
            Mission accomplished. Tap below to open your 2027 letter.
          </p>
          <div className="mt-3 sm:mt-5">
            <CrewmateDuo />
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.playVictory();
              spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.35);
              setStage("letter");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-[3px] border-[#0b0e14] bg-gradient-to-r from-[#f5c451] to-[#f472b6] px-6 py-2 font-display text-sm font-black tracking-wide text-[#0b0e14] shadow-[0_5px_0_#9d174d] transition hover:brightness-110 active:translate-y-0.5 sm:mt-6 sm:min-h-[52px] sm:px-8 sm:py-3 sm:text-base"
          >
            <Heart className="h-4 w-4 fill-current sm:h-5 sm:w-5" aria-hidden="true" />
            OPEN 2027 LETTER
          </button>
        </div>
      )}

      {stage === "letter" && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 my-auto max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border-[3px] border-[#38e8ff]/70 bg-[#0b1324]/92 p-3.5 shadow-[0_0_80px_rgba(56,232,255,0.28)] sm:p-6"
        >
          <div className="mb-2.5 text-center sm:mb-4">
            <div className="hidden sm:block">
              <CrewmateDuo />
            </div>
            {/* All 7 Memory Polaroid Wave Strip */}
            <div className="mt-2 flex items-center justify-start gap-2.5 overflow-x-auto px-2 py-2 sm:justify-center">
              {MISSION_CONFIG.memories
                .filter((m) => m.imageUrl)
                .map((mem, i) => (
                  <div
                    key={mem.id}
                    className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 border-white/85 bg-slate-900 shadow-lg sm:h-20 sm:w-16"
                    style={{
                      animation: `photoWave 2.8s ease-in-out ${i * 220}ms infinite`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mem.imageUrl}
                      alt={mem.title}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
            </div>
            <div className="mt-1.5 inline-block rounded-full border border-[#f5c451]/50 bg-[#f5c451]/15 px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#f5c451] sm:mt-2 sm:px-4 sm:py-1 sm:text-[11px]">
              HAPPY NEW YEAR 2027 • FOR {crewmateName.toUpperCase()}
            </div>
            <h1 className="mt-1.5 font-display text-lg font-black tracking-tight text-white sm:mt-2 sm:text-3xl">
              {newYearLetter.headline}
            </h1>
          </div>

          <div className="space-y-2 rounded-2xl border-2 border-cyan-500/30 bg-[#070d1b]/90 p-3 text-xs leading-relaxed text-slate-200 sm:space-y-3 sm:p-5 sm:text-base">
            {newYearLetter.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            <p className="pt-1 text-right font-display text-xs font-bold text-[#f472b6] sm:pt-2 sm:text-base">
              {newYearLetter.signOff}
            </p>
          </div>

          <p className="mt-2 text-center font-mono text-[10px] text-slate-400 sm:mt-3 sm:text-[11px]">
            Tip: Tap anywhere around the card for fireworks ✨
          </p>

          <div className="mt-2.5 flex flex-row gap-2.5 sm:mt-4 sm:gap-3">
            <button
              type="button"
              onClick={onExploreScene}
              className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#38e8ff] bg-[#38e8ff]/20 px-3 font-mono text-xs font-bold text-[#38e8ff] transition hover:bg-[#38e8ff]/30 sm:min-h-[48px] sm:px-4 sm:text-sm"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              VIEW SHIP
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-slate-500 bg-slate-800/85 px-4 font-mono text-xs font-bold text-slate-100 transition hover:bg-slate-700 sm:min-h-[48px] sm:px-5 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
