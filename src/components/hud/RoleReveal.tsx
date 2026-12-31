"use client";

import { useEffect, useState } from "react";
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
  CREWMATE: "Complete all ship tasks and identify the Impostors",
  SCIENTIST: "Access vitals at any time",
  ENGINEER: "Use the vents to move fast across the ship",
  TRACKER: "Track a crewmate's location",
  IMPOSTOR: "Sabotage and eliminate the crewmates",
};

const ROLE_DISPLAY_NAME: Record<string, string> = {
  CREWMATE: "Crewmate",
  SCIENTIST: "Scientist",
  ENGINEER: "Engineer",
  TRACKER: "Tracker",
  IMPOSTOR: "Impostor",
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
  const [stage, setStage] = useState<"team" | "role">("team");

  const normalizedRole = playerRole.trim().toUpperCase() || "CREWMATE";
  const isImpostor = normalizedRole === "IMPOSTOR";
  const impostorCount = isImpostor ? 2 : 3;
  const roleLabel = ROLE_DISPLAY_NAME[normalizedRole] ?? "Crewmate";
  const roleDescription =
    ROLE_DESCRIPTIONS[normalizedRole] ?? ROLE_DESCRIPTIONS.CREWMATE;

  useEffect(() => {
    if (stage === "team") {
      const t = setTimeout(() => {
        sfx.playKeyBeep(740, 0.06);
        setStage("role");
      }, 2800);
      return () => clearTimeout(t);
    }
  }, [stage]);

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
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col items-center justify-between overflow-hidden bg-[#000000] px-4 py-3 text-white select-none sm:py-10"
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

      {stage === "team" ? (
        <>
          {/* STAGE 1: CREWMATE / IMPOSTOR + There are X Impostors among us */}
          <div className="relative z-10 flex flex-col items-center pt-4 text-center">
            <h1
              id="role-reveal-title"
              className={`font-display text-5xl font-black tracking-[0.14em] uppercase au-text-outline sm:text-7xl ${
                isImpostor ? "text-[#ef4444]" : "text-[#67f5ff]"
              }`}
            >
              {isImpostor ? "IMPOSTOR" : "CREWMATE"}
            </h1>
            <p className="mt-3 font-mono text-base font-bold text-white sm:text-2xl">
              There are{" "}
              <span className="font-black text-[#ef4444]">{impostorCount}</span>{" "}
              <span className="font-black text-[#ef4444]">Impostors</span>{" "}
              among us
            </p>
          </div>

          {/* Dramatic Spotlight + Crewmate Lineup */}
          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center">
            <div
              className="pointer-events-none absolute top-1/2 h-44 w-[92%] max-w-3xl -translate-y-1/2 rounded-full blur-2xl"
              style={{
                background: isImpostor
                  ? "radial-gradient(ellipse at center, rgba(239,68,68,0.42) 0%, rgba(0,0,0,0) 72%)"
                  : "radial-gradient(ellipse at center, rgba(103,245,255,0.36) 0%, rgba(0,0,0,0) 72%)",
              }}
              aria-hidden="true"
            />
            <div className="relative flex w-full items-end justify-center gap-0.5 sm:gap-1.5">
              {lineup.map((member, index) => {
                const centerIndex = Math.floor(lineup.length / 2);
                const distanceFromCenter = Math.abs(index - centerIndex);
                const translateY = distanceFromCenter * 3;
                const scale = member.isPlayer
                  ? 1.15
                  : Math.max(0.7, 1 - distanceFromCenter * 0.04);

                return (
                  <div
                    key={member.key}
                    className={`flex flex-col items-center ${
                      member.isPlayer ? "z-20 mx-0.5 sm:mx-1.5" : "z-10 -mx-1 sm:-mx-0.5"
                    }`}
                    style={{
                      transform: `translateY(-${translateY}px) scale(${scale})`,
                    }}
                  >
                    <CrewmateSilhouette
                      color={member.color}
                      size={member.isPlayer ? 82 : 58}
                      isPlayer={member.isPlayer}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pb-2">
            <button
              type="button"
              onClick={() => {
                sfx.playKeyBeep(740, 0.06);
                setStage("role");
              }}
              className="rounded-xl border-2 border-white/25 bg-white/10 px-5 py-2 font-mono text-xs font-bold tracking-wider text-slate-200 transition hover:bg-white/20"
            >
              NEXT →
            </button>
          </div>
        </>
      ) : (
        <>
          {/* STAGE 2: Your role is [Scientist / Engineer / Tracker / Crewmate / Impostor] */}
          <div className="relative z-10 flex flex-col items-center pt-1 text-center sm:pt-4">
            <p
              className={`font-mono text-base font-bold sm:text-3xl ${
                isImpostor ? "text-[#ef4444]" : "text-[#67f5ff]"
              }`}
            >
              Your role is
            </p>
            <h1
              id="role-reveal-title"
              className={`mt-0.5 font-display text-4xl font-black tracking-wide au-text-outline sm:mt-1 sm:text-7xl ${
                isImpostor ? "text-[#ef4444]" : "text-[#67f5ff]"
              }`}
            >
              {roleLabel}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center">
            <div
              className="pointer-events-none absolute h-36 w-36 rounded-full blur-2xl sm:h-48 sm:w-48"
              style={{
                background: isImpostor
                  ? "radial-gradient(circle, rgba(239,68,68,0.4) 0%, rgba(0,0,0,0) 70%)"
                  : "radial-gradient(circle, rgba(103,245,255,0.35) 0%, rgba(0,0,0,0) 70%)",
              }}
              aria-hidden="true"
            />
            <div className="relative scale-100 sm:scale-135">
              <CrewmateSilhouette color={playerColor} size={74} isPlayer />
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2 pb-1 text-center sm:gap-4 sm:pb-4">
            <p
              className={`max-w-md font-mono text-xs font-bold sm:text-2xl ${
                isImpostor ? "text-[#fca5a5]" : "text-[#67f5ff]"
              }`}
            >
              {roleDescription}
            </p>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-[3px] border-[#0b0e14] bg-[#38e8ff] px-6 py-2 font-display text-sm font-black tracking-wider text-[#06131f] shadow-[0_5px_0_#0b5e73] transition hover:bg-[#62efff] active:translate-y-0.5 sm:min-h-[48px] sm:px-7 sm:py-2.5 sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              ENTER THE SKELD
            </button>
          </div>
        </>
      )}
    </div>
  );
}
