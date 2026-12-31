"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";
import { sfx } from "@/lib/sfx";

interface MedBayTaskProps {
  isCompleted: boolean;
  onStartScan: () => void;
  onComplete: () => void;
  onClose: () => void;
}

export function MedBayTask({
  isCompleted,
  onStartScan,
  onComplete,
  onClose,
}: MedBayTaskProps) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(isCompleted ? 100 : 0);

  useEffect(() => {
    if (!scanning) return;
    onStartScan();
    sfx.playScanPulse();

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanning(false);
          sfx.playTaskComplete();
          onComplete();
          return 100;
        }
        if (prev % 25 === 0) sfx.playScanPulse();
        return prev + 2;
      });
    }, 55);

    return () => clearInterval(interval);
  }, [scanning, onStartScan, onComplete]);

  const laserTop = scanning ? 12 + Math.sin(progress * 0.22) * 38 + 38 : progress >= 100 ? 85 : 14;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="MedBay Submit Scan Task"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px]"
    >
      {/* Olive / Dark-Green CRT Terminal Outer Frame */}
      <div className="relative max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-4 border-[#3c4d38] bg-gradient-to-b from-[#495c44] to-[#2e3b2b] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-3.5">
        {/* Top Terminal Bar */}
        <div className="mb-3 flex items-center justify-between border-b-2 border-[#232e20] pb-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-3 w-3 rounded-full border border-black/60 ${
                scanning
                  ? "animate-pulse bg-[#39e75f] shadow-[0_0_8px_#39e75f]"
                  : progress >= 100
                    ? "bg-[#39e75f]"
                    : "bg-amber-400"
              }`}
            />
            <h2 className="font-mono text-xs font-bold tracking-widest text-[#d7ecd1]">
              MEDBAY // SUBMIT SCAN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close MedBay task"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[#5b7156] bg-[#2a3627] text-[#d7ecd1] transition hover:bg-[#364633] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Recessed CRT Screen */}
        <div className="scanlines relative overflow-hidden rounded-xl border-4 border-[#182117] bg-[#06130a] p-2.5 shadow-[inset_0_0_28px_rgba(0,0,0,0.9)] sm:p-4">
          <div className="grid grid-cols-[112px_1fr] gap-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
            {/* Left: Animated 2D Crewmate Silhouette + Horizontal Laser */}
            <div className="relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-lg border border-[#39e75f]/30 bg-[#040d07] p-2 sm:h-44">
              <div className="absolute left-2 top-1.5 font-mono text-[9px] font-bold text-[#39e75f]/70">
                BIO-SCAN
              </div>
              <svg
                viewBox="0 0 100 120"
                className="h-32 w-28"
                aria-hidden="true"
              >
                {/* Scanner Base Pad */}
                <ellipse
                  cx="50"
                  cy="108"
                  rx="34"
                  ry="6"
                  fill="none"
                  stroke="#39e75f"
                  strokeWidth="2"
                  opacity="0.7"
                />
                {/* Crewmate Backpack */}
                <rect
                  x="16"
                  y="44"
                  width="14"
                  height="38"
                  rx="6"
                  fill="#124e24"
                  stroke="#39e75f"
                  strokeWidth="2.5"
                />
                {/* Crewmate Body */}
                <path
                  d="M30 34 C30 16, 74 16, 74 34 L74 92 C74 98, 66 102, 60 102 L58 102 L58 84 L46 84 L46 102 L42 102 C36 102, 30 98, 30 92 Z"
                  fill="#0e3a1b"
                  stroke="#39e75f"
                  strokeWidth="2.5"
                />
                {/* Crewmate Visor */}
                <rect
                  x="46"
                  y="32"
                  width="30"
                  height="17"
                  rx="8"
                  fill="#1b6b33"
                  stroke="#86efac"
                  strokeWidth="2"
                />
              </svg>

              {/* Horizontal Green Laser Beam */}
              {(scanning || progress >= 100) && (
                <div
                  style={{ top: `${Math.max(8, Math.min(88, laserTop))}%` }}
                  className="pointer-events-none absolute inset-x-2 h-1 bg-[#39e75f] shadow-[0_0_12px_#39e75f,0_0_24px_#39e75f] transition-[top] duration-75"
                />
              )}
            </div>

            {/* Right: Telemetry Readout */}
            <div className="flex flex-col justify-between gap-3 font-mono text-xs">
              <div className="space-y-1.5 rounded-lg border border-[#39e75f]/25 bg-[#081a0e] p-2.5">
                <div className="flex justify-between text-[#86efac]">
                  <span>STATUS:</span>
                  <span className="font-bold text-[#39e75f]">
                    {progress >= 100
                      ? "SCAN COMPLETE"
                      : scanning
                        ? "SCANNING..."
                        : "AWAITING INPUT"}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded border border-[#39e75f]/40 bg-[#030a05]">
                  <div
                    className="h-full bg-[#39e75f] shadow-[0_0_8px_#39e75f] transition-[width] duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="text-right text-[11px] font-bold text-[#39e75f]">
                  {progress}%
                </div>
              </div>

              {/* Medical Telemetry Fields */}
              <dl className="space-y-1 rounded-lg border border-[#39e75f]/25 bg-[#081a0e] p-2.5 text-[11px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#86efac]/75">HT / WT:</dt>
                  <dd className="font-bold text-[#39e75f]">3&apos;6&quot; / 92 LB</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#86efac]/75">SUS LEVEL:</dt>
                  <dd className="font-bold text-[#39e75f]">0.00%</dd>
                </div>
                {MISSION_CONFIG.medbayStats.map((stat) => (
                  <div key={stat.label} className="flex justify-between gap-2">
                    <dt className="text-[#86efac]/75">{stat.label}:</dt>
                    <dd className="text-right font-semibold text-[#bbf7d0]">
                      {progress >= 100 ? stat.value : scanning ? "READING..." : "---"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Bottom Action / Verified Banner */}
        <div className="mt-3">
          {progress >= 100 ? (
            <div className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border-2 border-[#39e75f]/60 bg-[#0b2613] px-4 font-mono text-sm font-bold text-[#39e75f]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              SCAN COMPLETE — 2027 CLEARANCE VERIFIED
            </div>
          ) : (
            <button
              type="button"
              disabled={scanning}
              onClick={() => setScanning(true)}
              className="min-h-[46px] w-full rounded-xl border-2 border-[#39e75f] bg-[#164a24] font-mono text-sm font-bold tracking-wider text-[#bbf7d0] shadow-lg transition hover:bg-[#1e6330] disabled:opacity-60"
            >
              {scanning ? "SCANNING CREWMATE..." : "START MEDBAY SCAN"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
