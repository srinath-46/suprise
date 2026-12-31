"use client";

import { useState } from "react";
import { CheckCircle2, Film, X } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";
import { sfx } from "@/lib/sfx";

interface MemoriesTaskProps {
  isCompleted: boolean;
  onComplete: () => void;
  onClose: () => void;
}

export function MemoriesTask({ isCompleted, onComplete, onClose }: MemoriesTaskProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const memories = MISSION_CONFIG.memories;
  const current = memories[activeIdx];

  const handleSelectCam = (idx: number) => {
    sfx.playKeyBeep(560 + idx * 70);
    setActiveIdx(idx);
    if (!visited.includes(idx)) {
      const nextVisited = [...visited, idx];
      setVisited(nextVisited);
      if (nextVisited.length === memories.length && !isCompleted) {
        sfx.playTaskComplete();
        onComplete();
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Security Cameras Memory Logs"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px]"
    >
      {/* Grey CRT Security Monitor Frame */}
      <div className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-4 border-[#3a4250] bg-gradient-to-b from-[#6e7787] via-[#555e6d] to-[#3f4754] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-3.5">
        {/* Top Bezel Header */}
        <div className="mb-3 flex items-center justify-between border-b-2 border-[#2f3642] pb-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-3 w-3 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"
            />
            <h2 className="font-mono text-xs font-bold tracking-widest text-slate-100">
              SECURITY // CAMERAS &amp; MEMORY LOGS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Security Logs"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-slate-500/80 bg-slate-800/80 text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Recessed CRT Screen */}
        <div className="scanlines grid grid-cols-1 gap-2.5 rounded-xl border-4 border-[#1b2029] bg-[#050a12] p-2.5 shadow-[inset_0_0_28px_rgba(0,0,0,0.9)] sm:grid-cols-[1.25fr_1fr] sm:p-3.5">
          {/* Active Enlarged Feed with 3D Parallax Tilt */}
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
              const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
              setTilt({ x, y });
            }}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
            }}
            className="relative overflow-hidden rounded-lg border-2 border-cyan-500/40 bg-[#08101e] p-2.5 transition-transform duration-150 sm:p-3"
          >
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] sm:mb-2 sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-bold text-red-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
                REC | {current.camLabel}
              </span>
              <span className="text-cyan-300">{current.dateLabel}</span>
            </div>

            <div
              className="mb-2 flex h-36 items-center justify-center overflow-hidden rounded border-2 bg-slate-950/90 p-1 text-center sm:h-48"
              style={{ borderColor: `${current.accentColor}66` }}
            >
              {current.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.imageUrl}
                  alt={current.title}
                  className="h-full w-full rounded object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Film
                    className="h-7 w-7"
                    style={{ color: current.accentColor }}
                    aria-hidden="true"
                  />
                  <span className="font-display text-base font-bold text-white">
                    {current.title}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">{current.caption}</p>
          </div>

          {/* Camera Grid Preview */}
          <div className="grid max-h-[240px] grid-cols-2 content-start gap-2 overflow-y-auto pr-1 sm:max-h-[290px]">
            {memories.map((mem, idx) => {
              const isSeen = visited.includes(idx);
              const isActive = activeIdx === idx;
              return (
                <button
                  key={mem.id}
                  type="button"
                  onClick={() => handleSelectCam(idx)}
                  className={`flex min-h-[48px] items-center justify-between rounded-lg border-2 px-3 py-2 text-left font-mono text-xs font-bold transition ${
                    isActive
                      ? "border-[#38e8ff] bg-cyan-500/20 text-cyan-200"
                      : isSeen
                        ? "border-[#39e75f]/45 bg-emerald-950/30 text-[#39e75f]"
                        : "border-slate-700 bg-slate-900/90 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <span className="truncate">
                    CAM 0{idx + 1}: {mem.title}
                  </span>
                  <span className="ml-2 shrink-0 text-[10px]">
                    {isActive ? "LIVE" : isSeen ? "OK" : "VIEW"}
                  </span>
                </button>
              );
            })}
            {memories.length === 3 && (
              <div className="flex min-h-[48px] items-center justify-between rounded-lg border-2 border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-500">
                <span>CAM 04: HALLWAY</span>
                <span>STANDBY</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Status */}
        {isCompleted && (
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#39e75f]/60 bg-[#0b2613] py-2 font-mono text-xs font-bold text-[#39e75f]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ALL MEMORY LOGS REVIEWED
          </div>
        )}
      </div>
    </div>
  );
}
