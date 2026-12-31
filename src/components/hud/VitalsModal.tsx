"use client";

import { useEffect } from "react";
import { Activity, X } from "lucide-react";

export interface VitalsBot {
  id: string;
  name: string;
  color: string;
  alive: boolean;
}

export interface VitalsModalProps {
  playerName: string;
  playerColor: string;
  bots: VitalsBot[];
  onClose: () => void;
}

function MiniCrewmateIcon({
  color,
  alive,
}: {
  color: string;
  alive: boolean;
}) {
  return (
    <svg
      width="30"
      height="36"
      viewBox="0 0 100 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={alive ? "shrink-0" : "shrink-0 opacity-45 grayscale"}
    >
      <rect
        x="8"
        y="38"
        width="20"
        height="46"
        rx="9"
        fill={color}
        stroke="#041512"
        strokeWidth="6"
      />
      <path
        d="M26 42 C26 16, 40 8, 56 8 C72 8, 86 16, 86 42 L86 95 C86 103, 79 108, 72 108 C65 108, 61 103, 61 95 L61 89 L50 89 L50 95 C50 103, 45 108, 38 108 C31 108, 26 103, 26 95 Z"
        fill={color}
        stroke="#041512"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect
        x="45"
        y="25"
        width="43"
        height="26"
        rx="12.5"
        fill="#93e2ff"
        stroke="#041512"
        strokeWidth="5.5"
      />
      <ellipse cx="69" cy="31" rx="9" ry="3.5" fill="#ffffff" fillOpacity="0.85" />
    </svg>
  );
}

function EcgWaveform({ alive, index }: { alive: boolean; index: number }) {
  if (!alive) {
    return (
      <svg
        viewBox="0 0 120 32"
        className="h-7 w-full"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="16"
          x2="120"
          y2="16"
          stroke="#ef4444"
          strokeWidth="2.2"
          strokeOpacity="0.9"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 32"
      className="h-7 w-full overflow-visible"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {/* Dim static baseline */}
      <path
        d="M0 16 L24 16 L30 16 L34 11 L38 20 L43 4 L48 28 L53 13 L57 16 L84 16 L90 16 L94 11 L98 20 L103 4 L108 28 L113 13 L120 16"
        fill="none"
        stroke="#10b981"
        strokeWidth="1.4"
        strokeOpacity="0.22"
      />
      {/* Animated glowing ECG pulse */}
      <path
        d="M0 16 L24 16 L30 16 L34 11 L38 20 L43 4 L48 28 L53 13 L57 16 L84 16 L90 16 L94 11 L98 20 L103 4 L108 28 L113 13 L120 16"
        fill="none"
        stroke="#34d399"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="vitals-ecg-pulse"
        style={{
          animationDelay: `${(index % 5) * -0.28}s`,
        }}
      />
    </svg>
  );
}

export function VitalsModal({
  playerName,
  playerColor,
  bots,
  onClose,
}: VitalsModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const crewList = [
    { id: "player", name: playerName, color: playerColor, alive: true, isYou: true },
    ...bots.map((b) => ({ ...b, isYou: false })),
  ];

  const aliveCount = crewList.filter((m) => m.alive).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vitals-modal-title"
      onClick={onClose}
    >
      <style>{`
        @keyframes vitals-sweep {
          0% {
            stroke-dashoffset: 180;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        .vitals-ecg-pulse {
          stroke-dasharray: 48 132;
          animation: vitals-sweep 1.6s linear infinite;
          filter: drop-shadow(0 0 4px rgba(52, 211, 153, 0.75));
        }
      `}</style>

      {/* Tablet Outer Bezel */}
      <div
        className="relative max-h-[94dvh] w-full max-w-4xl overflow-hidden rounded-2xl border-[4px] border-[#1f2937] bg-[#0b1315] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CRT Screen */}
        <div
          className="relative overflow-hidden rounded-xl border-2 border-emerald-500/35 bg-[#031714] p-2.5 text-emerald-100 shadow-[inset_0_0_40px_rgba(16,185,129,0.14)] sm:p-5"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(16,185,129,0.05) 0px, rgba(16,185,129,0.05) 1px, transparent 1px, transparent 3px)",
          }}
        >
          {/* Header */}
          <div className="mb-2 flex items-center justify-between border-b border-emerald-500/30 pb-2 sm:mb-4 sm:pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="vitals-modal-title"
                  className="font-mono text-base font-extrabold tracking-[0.18em] text-emerald-300 uppercase sm:text-lg"
                >
                  CREW VITALS MONITOR
                </h2>
                <p className="font-mono text-[11px] text-emerald-400/75">
                  SCIENTIST PORTABLE TELEMETRY • {aliveCount}/{crewList.length} ACTIVE
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Vitals"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-950/70 text-emerald-200 transition hover:border-emerald-300 hover:bg-emerald-900/70"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable 2-3 Column Grid of All 15 Players */}
          <div className="grid max-h-[68dvh] grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 sm:gap-2.5">
            {crewList.map((member, idx) => (
              <div
                key={member.id}
                className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 transition sm:gap-2.5 sm:px-3 sm:py-2 ${
                  member.alive
                    ? "border-emerald-500/35 bg-[#06241f]/90"
                    : "border-red-500/40 bg-[#220a0d]/85"
                }`}
              >
                <MiniCrewmateIcon color={member.color} alive={member.alive} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`truncate font-mono text-xs font-bold tracking-wide sm:text-sm ${
                        member.alive ? "text-emerald-100" : "text-red-300 line-through"
                      }`}
                    >
                      {member.name}
                    </span>
                    {member.isYou && (
                      <span className="rounded bg-cyan-400/20 px-1 py-0.5 font-mono text-[9px] font-bold text-cyan-300 uppercase">
                        YOU
                      </span>
                    )}
                  </div>
                  <EcgWaveform alive={member.alive} index={idx} />
                </div>

                <span
                  className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-black tracking-wider uppercase ${
                    member.alive
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                      : "border-red-500/60 bg-red-500/25 text-red-400"
                  }`}
                >
                  {member.alive ? "OK" : "DEAD"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
