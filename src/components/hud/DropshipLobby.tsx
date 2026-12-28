"use client";

import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";

export interface LobbyBot {
  name: string;
  color: string;
}

interface DropshipLobbyProps {
  playerName: string;
  playerColor: string;
  impostorCount: number;
  bots: LobbyBot[];
  onComplete: () => void;
}

const LOBBY_SECONDS = 7;

const LOBBY_SPOTS: { x: number; y: number }[] = [
  { x: 52, y: 45 }, // Player center-right near laptop
  { x: 24, y: 39 },
  { x: 34, y: 37 },
  { x: 44, y: 35 },
  { x: 61, y: 36 },
  { x: 69, y: 41 },
  { x: 28, y: 52 },
  { x: 39, y: 50 },
  { x: 49, y: 58 },
  { x: 60, y: 54 },
  { x: 71, y: 53 },
  { x: 34, y: 65 },
  { x: 45, y: 69 },
  { x: 58, y: 66 },
  { x: 67, y: 64 },
];

function LobbyCrewmate({
  name,
  color,
  isPlayer = false,
  delayMs = 0,
}: {
  name: string;
  color: string;
  isPlayer?: boolean;
  delayMs?: number;
}) {
  return (
    <div
      className="flex flex-col items-center select-none"
      style={{
        animation: `lobbyBob 1.9s ease-in-out ${delayMs}ms infinite alternate`,
      }}
    >
      <span
        className={`mb-0.5 rounded px-1.5 py-0.5 font-display text-[10px] font-black tracking-wide sm:text-xs au-text-outline-sm ${
          isPlayer ? "text-cyan-300" : "text-white"
        }`}
      >
        {name}
      </span>
      <svg
        width="38"
        height="44"
        viewBox="0 0 100 116"
        fill="none"
        className="w-8 h-9 sm:w-10 sm:h-11 drop-shadow-[0_4px_4px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <rect
          x="8"
          y="38"
          width="19"
          height="42"
          rx="8"
          fill={color}
          stroke="#0b0e14"
          strokeWidth="6"
        />
        <path
          d="M25 40 C25 16, 39 8, 55 8 C71 8, 85 16, 85 40 L85 90 C85 98, 78 103, 71 103 C64 103, 60 98, 60 90 L60 85 L49 85 L49 90 C49 98, 44 103, 37 103 C30 103, 25 98, 25 90 Z"
          fill={color}
          stroke="#0b0e14"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect
          x="44"
          y="23"
          width="42"
          height="24"
          rx="11"
          fill="#93e2ff"
          stroke="#0b0e14"
          strokeWidth="5.5"
        />
        <ellipse cx="67" cy="29" rx="8" ry="3" fill="#ffffff" fillOpacity="0.88" />
      </svg>
    </div>
  );
}

export function DropshipLobby({
  playerName,
  playerColor,
  impostorCount,
  bots,
  onComplete,
}: DropshipLobbyProps) {
  const [secondsLeft, setSecondsLeft] = useState(LOBBY_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      sfx.playKeyBeep(880, 0.08);
      onComplete();
      return;
    }
    const timer = setTimeout(() => {
      if (secondsLeft <= 4) {
        sfx.playKeyBeep(620, 0.04);
      }
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, onComplete]);

  const roster = [
    { name: playerName, color: playerColor, isPlayer: true },
    ...bots.slice(0, 14).map((b) => ({ name: b.name, color: b.color, isPlayer: false })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#040711] text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Dropship Lobby"
    >
      <style>{`
        @keyframes lobbyBob {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-4px); }
        }
      `}</style>

      {/* Outer Starfield */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {[
          { left: "8%", top: "14%" },
          { left: "88%", top: "18%" },
          { left: "93%", top: "24%" },
          { left: "84%", top: "76%" },
          { left: "12%", top: "82%" },
        ].map((s, i) => (
          <span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full bg-white/80"
            style={{ left: s.left, top: s.top }}
          />
        ))}
      </div>

      {/* Dropship Interior Cabin */}
      <div className="relative h-full w-full max-w-6xl max-h-[760px] flex items-center justify-center p-2 sm:p-6">
        <svg
          viewBox="0 0 1200 720"
          className="h-full w-full object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.9)]"
          aria-hidden="true"
        >
          {/* Outer Ship Hull */}
          <path
            d="M 180 60 L 820 60 L 920 190 L 920 560 L 820 660 L 180 660 L 120 560 L 120 190 Z"
            fill="#37434a"
            stroke="#0b0e14"
            strokeWidth="10"
          />
          {/* Inner Cabin Floor */}
          <path
            d="M 215 110 L 790 110 L 870 215 L 870 535 L 790 615 L 215 615 L 165 535 L 165 215 Z"
            fill="#566369"
            stroke="#0b0e14"
            strokeWidth="7"
          />
          {/* Yellow/Teal Floor Grid Lines */}
          <g stroke="#8e9b52" strokeWidth="2.5" opacity="0.55">
            <line x1="210" y1="380" x2="825" y2="380" />
            <line x1="190" y1="445" x2="845" y2="445" />
            <line x1="190" y1="510" x2="845" y2="510" />
            <line x1="300" y1="330" x2="300" y2="610" />
            <line x1="410" y1="330" x2="410" y2="610" />
            <line x1="520" y1="330" x2="520" y2="610" />
            <line x1="630" y1="330" x2="630" y2="610" />
            <line x1="740" y1="330" x2="740" y2="610" />
          </g>
          {/* Back Cabin Wall & Center Door */}
          <rect x="215" y="110" width="575" height="175" fill="#465258" stroke="#0b0e14" strokeWidth="6" />
          <rect x="445" y="130" width="135" height="125" rx="18" fill="#2d373d" stroke="#0b0e14" strokeWidth="6" />
          <line x1="512" y1="130" x2="512" y2="255" stroke="#0b0e14" strokeWidth="5" />
          {/* Blue Passenger Seats */}
          {[250, 305, 360, 625, 680, 735].map((x) => (
            <rect
              key={x}
              x={x}
              y="195"
              width="40"
              height="55"
              rx="8"
              fill="#3b6e8c"
              stroke="#0b0e14"
              strokeWidth="4.5"
            />
          ))}
          {/* Green Storage Crates */}
          <rect x="235" y="340" width="88" height="72" rx="8" fill="#466957" stroke="#0b0e14" strokeWidth="5" />
          <rect x="705" y="455" width="95" height="78" rx="8" fill="#466957" stroke="#0b0e14" strokeWidth="5" />
          <rect x="260" y="510" width="92" height="76" rx="8" fill="#466957" stroke="#0b0e14" strokeWidth="5" />
          {/* Laptop on left crate */}
          <rect x="255" y="328" width="44" height="28" rx="4" fill="#1e293b" stroke="#0b0e14" strokeWidth="4" />
          <rect x="260" y="333" width="34" height="18" fill="#38bdf8" />
        </svg>

        {/* 15 Crewmates Standing in Dropship */}
        <div className="pointer-events-none absolute inset-0">
          {roster.map((member, idx) => {
            const spot = LOBBY_SPOTS[idx % LOBBY_SPOTS.length];
            return (
              <div
                key={`${member.name}-${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              >
                <LobbyCrewmate
                  name={member.name}
                  color={member.color}
                  isPlayer={member.isPlayer}
                  delayMs={idx * 130}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Top-Left Game Settings Overlay */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-xl bg-black/45 px-3 py-2 font-mono text-[10px] leading-relaxed text-slate-100 backdrop-blur-xs sm:left-6 sm:top-5 sm:text-xs">
        <p className="font-black text-white">Recommended Settings</p>
        <p>Map: The Skeld</p>
        <p># Impostors: {impostorCount}</p>
        <p>Confirm Ejects: On</p>
        <p>Kill Cooldown: 8s</p>
        <p>Player Speed: 1x</p>
        <p>Crewmate Vision: 1x</p>
        <p>Scientist / Engineer / Tracker: Active</p>
      </div>

      {/* Top-Right Starting Countdown Pill */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-6 sm:top-5">
        <div className="rounded-xl border-[3px] border-[#0b0e14] bg-[#0f172a]/90 px-3.5 py-2 font-display text-xs font-black tracking-wide text-cyan-300 shadow-lg sm:text-sm">
          Starting in {secondsLeft}s
        </div>
        <button
          type="button"
          onClick={() => {
            sfx.playKeyBeep(880, 0.08);
            onComplete();
          }}
          className="rounded-xl border-[3px] border-[#0b0e14] bg-[#22c55e] px-3 py-2 font-display text-xs font-black text-[#052e16] shadow-[0_3px_0_#15803d] transition hover:bg-[#4ade80] active:translate-y-0.5 sm:text-sm"
        >
          START
        </button>
      </div>

      {/* Bottom-Center PRIVATE + Code + 15/15 */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 sm:bottom-6 sm:gap-6">
        <span className="rounded-xl border-[3px] border-[#0b0e14] bg-red-600 px-3.5 py-1 font-display text-xs font-black tracking-widest text-white shadow-md sm:text-sm">
          PRIVATE
        </span>
        <div className="text-center font-display text-xs font-black text-white au-text-outline-sm sm:text-sm">
          <div className="text-[10px] text-slate-300">Code</div>
          <div>NY2027</div>
        </div>
        <div className="font-display text-sm font-black text-[#4ade80] au-text-outline-sm sm:text-base">
          {roster.length}/15
        </div>
      </div>
    </div>
  );
}
