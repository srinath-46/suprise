"use client";

import { Play } from "lucide-react";
import { sfx } from "@/lib/sfx";

export interface RoleRevealBot {
  name: string;
  color: string;
}

export interface RoleRevealProps {
  playerName: string;
  playerColor: string;
  playerRole?: string;
  bots: RoleRevealBot[];
  onStart: () => void;
}

const ROLE_DESCRIPTIONS: Record<string, string> = {
  CREWMATE: "Complete all ship tasks and identify the Impostors before it's too late.",
  SCIENTIST: "Access portable Vitals anywhere on the ship to monitor crewmate heartbeats.",
  ENGINEER: "Use the ship's vents to move quickly between rooms and spot suspicious activity.",
  TRACKER: "Plant a tracking beacon on a crewmate to follow their location across the ship.",
  IMPOSTOR: "Use vents, fake tasks, and eliminate the crewmates to win!",
};

function CrewmateSilhouette({
  color,
  size = 84,
  isPlayer = false,
}: {
  color: string;
  size?: number;
  isPlayer?: boolean;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.18)}
      viewBox="0 0 100 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`h-auto ${
        isPlayer
          ? "w-14 sm:w-16 lg:w-[70px] drop-shadow-[0_0_18px_rgba(56,232,255,0.45)]"
          : "w-10 sm:w-11 lg:w-12 drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)]"
      }`}
    >
      {/* Backpack */}
      <rect
        x="8"
        y="38"
        width="20"
        height="46"
        rx="9"
        fill={color}
        stroke="#090d16"
        strokeWidth="5.5"
      />
      <rect x="11" y="56" width="14" height="24" rx="5" fill="#000000" fillOpacity="0.22" />

      {/* Main Bean Body + Legs */}
      <path
        d="M26 42 C26 16, 40 8, 56 8 C72 8, 86 16, 86 42 L86 95 C86 103, 79 108, 72 108 C65 108, 61 103, 61 95 L61 89 L50 89 L50 95 C50 103, 45 108, 38 108 C31 108, 26 103, 26 95 Z"
        fill={color}
        stroke="#090d16"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Lower Body Shadow */}
      <path
        d="M29 66 C34 78, 55 83, 83 74 L83 94 C83 100, 77 105, 72 105 C66 105, 63 101, 63 94 L63 86 L47 86 L47 94 C47 101, 43 105, 38 105 C33 105, 29 100, 29 94 Z"
        fill="#000000"
        fillOpacity="0.2"
      />

      {/* Visor */}
      <rect
        x="45"
        y="25"
        width="43"
        height="26"
        rx="12.5"
        fill="#93e2ff"
        stroke="#090d16"
        strokeWidth="5"
      />
      {/* Visor lower shade */}
      <path
        d="M49 38 C56 44, 74 44, 84 37 C84 44, 77 48, 67 48 C56 48, 49 44, 49 38 Z"
        fill="#4ea4cc"
      />
      {/* Visor specular highlight */}
      <ellipse cx="69" cy="31" rx="9" ry="3.5" fill="#ffffff" fillOpacity="0.88" />
    </svg>
  );
}

const STAR_POSITIONS = [
  { left: "6%", top: "12%", size: 2, opacity: 0.7 },
  { left: "14%", top: "28%", size: 3, opacity: 0.85 },
  { left: "22%", top: "8%", size: 2, opacity: 0.5 },
  { left: "31%", top: "19%", size: 2, opacity: 0.75 },
  { left: "44%", top: "10%", size: 3, opacity: 0.65 },
  { left: "58%", top: "16%", size: 2, opacity: 0.8 },
  { left: "67%", top: "9%", size: 2, opacity: 0.55 },
  { left: "78%", top: "22%", size: 3, opacity: 0.9 },
  { left: "89%", top: "13%", size: 2, opacity: 0.6 },
  { left: "93%", top: "31%", size: 2, opacity: 0.7 },
  { left: "9%", top: "74%", size: 2, opacity: 0.6 },
  { left: "19%", top: "86%", size: 3, opacity: 0.8 },
  { left: "36%", top: "79%", size: 2, opacity: 0.5 },
  { left: "52%", top: "88%", size: 2, opacity: 0.75 },
  { left: "71%", top: "82%", size: 3, opacity: 0.7 },
  { left: "85%", top: "76%", size: 2, opacity: 0.65 },
  { left: "94%", top: "89%", size: 2, opacity: 0.8 },
];

export function RoleReveal({
  playerName,
  playerColor,
  playerRole = "CREWMATE",
  bots,
  onStart,
}: RoleRevealProps) {
  const normalizedRole = playerRole.trim().toUpperCase() || "CREWMATE";
  const roleDescription =
    ROLE_DESCRIPTIONS[normalizedRole] ?? ROLE_DESCRIPTIONS.CREWMATE;

  const splitIndex = Math.floor(bots.length / 2);
  const leftBots = bots.slice(0, splitIndex);
  const rightBots = bots.slice(splitIndex);

  const lineup = [
    ...leftBots.map((bot, i) => ({ ...bot, isPlayer: false, key: `left-${i}-${bot.name}` })),
    { name: playerName, color: playerColor, isPlayer: true, key: `player-${playerName}` },
    ...rightBots.map((bot, i) => ({ ...bot, isPlayer: false, key: `right-${i}-${bot.name}` })),
  ];

  const handleStart = () => {
    sfx.playKeyBeep(880, 0.08);
    onStart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#040711] px-4 py-8 text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-reveal-title"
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

      {/* Top Title Block */}
      <div className="relative z-10 mt-2 flex flex-col items-center text-center sm:mt-6">
        <span className="mb-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.22em] text-cyan-300 uppercase">
          THE SKELD • MISSION BRIEFING
        </span>
        <h1
          id="role-reveal-title"
          className={`font-display text-5xl font-black tracking-[0.14em] uppercase au-text-outline sm:text-7xl ${
            normalizedRole === "IMPOSTOR" ? "text-[#ef4444]" : "text-[#38e8ff]"
          }`}
        >
          {normalizedRole}
        </h1>
        <p className="mt-2 max-w-xl text-xs font-semibold tracking-wide text-cyan-200/90 sm:text-sm">
          {roleDescription}
        </p>
        <p className="mt-2.5 text-base font-bold tracking-wide text-slate-100 au-text-outline-sm sm:text-xl">
          There are{" "}
          <span className="font-extrabold text-[#ef4444]">3 Impostors</span>{" "}
          among us
        </p>
      </div>

      {/* Center Spotlight Band + Crewmate Lineup */}
      <div className="relative z-10 my-4 flex w-full max-w-6xl items-center justify-center py-4 sm:my-6 sm:py-8">
        {/* Horizontal Cyan Spotlight Band */}
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-40 -translate-y-1/2 sm:h-48"
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(56,232,255,0.14) 18%, rgba(56,232,255,0.34) 50%, rgba(56,232,255,0.14) 82%, transparent 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-6 top-1/2 h-[2px] -translate-y-20 bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent sm:-translate-y-24"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-6 top-1/2 h-[2px] translate-y-20 bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent sm:translate-y-24"
          aria-hidden="true"
        />

        {/* Crewmates Row */}
        <div className="relative z-10 flex flex-wrap items-end justify-center gap-x-1.5 gap-y-2.5 sm:gap-x-2 md:gap-x-2.5 lg:flex-nowrap lg:gap-x-2">
          {lineup.map((member) => (
            <div
              key={member.key}
              className={`flex flex-col items-center transition-transform duration-300 ${
                member.isPlayer ? "z-20 scale-105 sm:scale-110" : "opacity-95"
              }`}
            >
              <CrewmateSilhouette
                color={member.color}
                size={member.isPlayer ? 70 : 48}
                isPlayer={member.isPlayer}
              />
              <div className="mt-1.5 flex flex-col items-center">
                <span
                  className={`max-w-[56px] truncate text-[10px] font-extrabold tracking-wide au-text-outline-sm sm:max-w-[68px] sm:text-xs ${
                    member.isPlayer ? "text-[#38e8ff]" : "text-slate-100"
                  }`}
                >
                  {member.name}
                </span>
                {member.isPlayer && (
                  <span className="mt-0.5 rounded bg-cyan-400/20 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-widest text-cyan-200 uppercase">
                    YOU
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="relative z-10 mb-2 flex flex-col items-center gap-2 sm:mb-6">
        <button
          type="button"
          onClick={handleStart}
          className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border-[3px] border-[#090d16] bg-[#38e8ff] px-8 py-3 font-display text-lg font-black tracking-wider text-[#06131f] shadow-[0_6px_0_#0b5e73,0_0_28px_rgba(56,232,255,0.4)] transition hover:bg-[#62efff] active:translate-y-0.5"
        >
          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
          START MISSION
        </button>
        <p className="font-mono text-[11px] text-slate-400">
          Complete tasks • Watch for suspicious behavior • Protect the crew
        </p>
      </div>
    </div>
  );
}
