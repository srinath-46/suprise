"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX, PartyPopper, Map as MapIcon, Wrench, Megaphone, Activity, Crosshair, Skull, ArrowUpRight, Zap } from "lucide-react";
import { MISSION_CONFIG, SUIT_COLORS, TaskId } from "@/config/missionConfig";
import { StationDef } from "@/game/skeldMap";

interface GameHUDProps {
  playerRole: string;
  completedTasks: TaskId[];
  activeTask: TaskId | null;
  suitColor: string;
  soundOn: boolean;
  showFinale: boolean;
  currentRoom: string;
  nearStation: StationDef | null;
  hasNearBody: boolean;
  nearBot?: boolean;
  killCooldown?: number;
  nearVent?: boolean;
  lightsSabotaged?: boolean;
  sabotageCooldown?: number;
  trackPingText?: string | null;
  onChangeSuitColor: (hex: string) => void;
  onToggleSound: () => void;
  onOpenFinale: () => void;
  onOpenMap: () => void;
  onUseStation: (station: StationDef) => void;
  onReportBody: () => void;
  onUseAbility?: () => void;
  onKill?: () => void;
  onVent?: () => void;
  onSabotage?: () => void;
}

const TASK_LIST: { id: TaskId; label: string }[] = [
  { id: "admin", label: "Admin: Swipe Card" },
  { id: "medbay", label: "MedBay: Submit Scan" },
  { id: "memories", label: "Security: Memory Logs" },
  { id: "wiring", label: "Electrical: Fix Wiring" },
  { id: "navigation", label: "Navigation: Chart Course" },
  { id: "storage", label: "Storage: Fuel Engines" },
];

function useCountdown(targetIso: string) {
  const [label, setLabel] = useState("2027");

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setLabel("HAPPY 2027!");
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setLabel(
        `${d}d ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return label;
}

export function GameHUD({
  playerRole,
  completedTasks,
  activeTask,
  suitColor,
  soundOn,
  showFinale,
  currentRoom,
  nearStation,
  hasNearBody,
  nearBot = false,
  killCooldown = 0,
  nearVent = false,
  lightsSabotaged = false,
  sabotageCooldown = 0,
  trackPingText,
  onChangeSuitColor,
  onToggleSound,
  onOpenFinale,
  onOpenMap,
  onUseStation,
  onReportBody,
  onUseAbility,
  onKill,
  onVent,
  onSabotage,
}: GameHUDProps) {
  const countdown = useCountdown(MISSION_CONFIG.targetDateIso);
  const allDone = completedTasks.length === TASK_LIST.length;

  return (
    <>
      {/* Top Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-2.5 md:p-4">
        {/* Authentic Among Us Top-Left Task Bar + Task List */}
        <div className="pointer-events-auto w-full max-w-[260px] space-y-1.5">
          {/* Green Segmented Progress Bar */}
          <div className="rounded-lg border-[3px] border-[#0b0e14] bg-[#2a313d]/90 p-1.5 shadow-lg">
            <div className="mb-1 flex items-center justify-between px-0.5 text-[11px] font-bold tracking-wide text-white au-text-outline-sm">
              <span>TOTAL TASKS COMPLETED</span>
              <span className="text-[#39e75f]">
                {completedTasks.length}/{TASK_LIST.length}
              </span>
            </div>
            <div className="relative h-4 w-full overflow-hidden rounded border-2 border-[#0b0e14] bg-[#161a22]">
              <div
                className="h-full bg-[#38d94b] transition-[width] duration-300"
                style={{ width: `${(completedTasks.length / TASK_LIST.length) * 100}%` }}
              />
              {/* Segment dividers */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-6">
                <div className="border-r-2 border-[#0b0e14]/70" />
                <div className="border-r-2 border-[#0b0e14]/70" />
                <div className="border-r-2 border-[#0b0e14]/70" />
                <div className="border-r-2 border-[#0b0e14]/70" />
                <div className="border-r-2 border-[#0b0e14]/70" />
                <div />
              </div>
            </div>
          </div>

          {/* Translucent Olive-Grey Task List */}
          <div className="rounded-lg border-2 border-[#0b0e14]/80 bg-[#232933]/75 px-2.5 py-2 shadow-md">
            {playerRole === "IMPOSTOR" && (
              <div className="mb-1 font-mono text-[10px] font-black text-red-400">
                FAKE TASKS (OR ELIMINATE CREW):
              </div>
            )}
            <ul className="space-y-1">
              {TASK_LIST.map((task) => {
                const done = completedTasks.includes(task.id);
                const active = activeTask === task.id;
                return (
                  <li
                    key={task.id}
                    className={`text-xs font-bold au-text-outline-sm ${
                      done
                        ? "text-[#38d94b]"
                        : active
                          ? "text-[#facc15]"
                          : "text-white"
                    }`}
                  >
                    {task.label} {done ? "(1/1)" : "(0/1)"}
                  </li>
                );
              })}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-slate-700/80 pt-1.5 font-mono text-[10px] text-slate-300">
              <span>ROLE: <strong className="text-[#38e8ff]">{playerRole}</strong></span>
              <span className="text-slate-400">WASD • E</span>
            </div>
          </div>
        </div>

        {/* Top-Right: Authentic Circular Among Us Map / Sound / Countdown */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            {/* 2027 Countdown Badge */}
            <div className="rounded-full border-[3px] border-[#0b0e14] bg-[#2a313d]/90 px-3 py-1.5 font-mono text-xs font-bold text-[#f5c451] shadow-lg au-text-outline-sm">
              {countdown}
            </div>

            {/* Circular Map Button */}
            <button
              type="button"
              onClick={onOpenMap}
              aria-label="Open Skeld Ship Map"
              className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#0b0e14] bg-[#8b9bb4] text-[#0b0e14] shadow-lg transition hover:bg-[#a9b8cf] active:scale-95"
            >
              <MapIcon className="h-6 w-6 stroke-[2.4]" aria-hidden="true" />
            </button>

            {/* Circular Sound Button */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
              className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#0b0e14] bg-[#8b9bb4] text-[#0b0e14] shadow-lg transition hover:bg-[#a9b8cf] active:scale-95"
            >
              {soundOn ? (
                <Volume2 className="h-6 w-6 stroke-[2.4]" />
              ) : (
                <VolumeX className="h-6 w-6 stroke-[2.4]" />
              )}
            </button>
          </div>

          {/* Suit Color Pills */}
          <div className="flex items-center gap-1.5 rounded-full border-[3px] border-[#0b0e14] bg-[#232933]/90 px-2.5 py-1 shadow-md">
            {SUIT_COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => onChangeSuitColor(c.hex)}
                aria-label={`Select ${c.name} suit color`}
                className={`h-5 w-5 rounded-full border-2 transition ${
                  suitColor === c.hex
                    ? "scale-110 border-white"
                    : "border-[#0b0e14] opacity-85 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom-Center: Iconic Among Us Room Name Banner */}
      {!activeTask && !showFinale && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <div className="text-xl font-bold tracking-wider text-white au-text-outline md:text-2xl">
            {currentRoom}
          </div>
        </div>
      )}

      {/* Sabotage / Tracker Ping Toast */}
      {(lightsSabotaged || trackPingText) && !activeTask && !showFinale && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-4">
          <div className="rounded-full border-[3px] border-[#0b0e14] bg-[#0f2942]/95 px-4 py-1.5 font-mono text-xs font-bold text-[#38e8ff] shadow-xl au-text-outline-sm">
            {lightsSabotaged ? "SABOTAGE: LIGHTS DIMMED!" : trackPingText}
          </div>
        </div>
      )}

      {/* Bottom-Right: Playable Role Ability + REPORT + USE */}
      {!activeTask && !showFinale && (
        <div className="fixed bottom-5 right-5 z-30 flex items-center gap-3">
          {(playerRole === "SCIENTIST" || playerRole === "TRACKER") && onUseAbility && (
            <button
              type="button"
              onClick={onUseAbility}
              aria-label={playerRole === "SCIENTIST" ? "Open Vitals" : "Track Crewmate"}
              className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] bg-[#38e8ff] text-[#0b0e14] shadow-2xl transition hover:bg-cyan-300 active:scale-95"
            >
              {playerRole === "SCIENTIST" ? (
                <Activity className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Crosshair className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
              )}
              <span className="mt-0.5 text-[10px] font-black tracking-wider">
                {playerRole === "SCIENTIST" ? "VITALS" : "TRACK"}
              </span>
            </button>
          )}
          {allDone && (
            <button
              type="button"
              onClick={onOpenFinale}
              className="hud-pulse flex h-16 items-center gap-2 rounded-full border-[4px] border-[#0b0e14] bg-[#f5c451] px-5 text-sm font-extrabold tracking-wide text-[#0b0e14] shadow-2xl transition hover:bg-[#fcd36a] active:scale-95"
            >
              <PartyPopper className="h-5 w-5" aria-hidden="true" />
              2027 WISHES
            </button>
          )}

          {(playerRole === "IMPOSTOR" || playerRole === "ENGINEER") && onVent && (
            <button
              type="button"
              disabled={!nearVent}
              onClick={onVent}
              aria-label="Use Vent"
              className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] shadow-2xl transition ${
                nearVent
                  ? "hud-pulse bg-slate-200 text-[#0b0e14] hover:bg-white active:scale-95"
                  : "cursor-not-allowed bg-[#475569]/55 text-slate-400 opacity-45"
              }`}
            >
              <ArrowUpRight className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
              <span className="mt-0.5 text-[10px] font-black tracking-wider">VENT</span>
            </button>
          )}

          {playerRole === "IMPOSTOR" && onSabotage && (
            <button
              type="button"
              disabled={lightsSabotaged || sabotageCooldown > 0}
              onClick={onSabotage}
              aria-label="Sabotage Lights"
              className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] shadow-2xl transition ${
                !lightsSabotaged && sabotageCooldown <= 0
                  ? "bg-amber-400 text-[#0b0e14] hover:bg-amber-300 active:scale-95"
                  : "cursor-not-allowed bg-[#475569]/60 text-slate-300 opacity-55"
              }`}
            >
              <Zap className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
              <span className="mt-0.5 text-[10px] font-black tracking-wider">
                {sabotageCooldown > 0 ? `${sabotageCooldown}s` : "SABOTAGE"}
              </span>
            </button>
          )}

          {playerRole === "IMPOSTOR" && onKill && (
            <button
              type="button"
              disabled={!nearBot || killCooldown > 0}
              onClick={onKill}
              aria-label="Eliminate Crewmate"
              className={`flex h-24 w-24 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] shadow-2xl transition ${
                nearBot && killCooldown <= 0
                  ? "hud-pulse bg-[#ef4444] text-white hover:bg-red-400 active:scale-95"
                  : "cursor-not-allowed bg-[#475569]/65 text-slate-300 opacity-60"
              }`}
            >
              <Skull className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
              <span className="mt-0.5 text-xs font-black tracking-wider">
                {killCooldown > 0 ? `${killCooldown}s` : "KILL"}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasNearBody}
            onClick={onReportBody}
            aria-label="Report dead body"
            className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] shadow-2xl transition ${
              hasNearBody
                ? "hud-pulse bg-[#ef4444] text-white hover:bg-red-400 active:scale-95"
                : "cursor-not-allowed bg-[#475569]/55 text-slate-400 opacity-45"
            }`}
          >
            <Megaphone className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
            <span className="mt-0.5 text-[11px] font-black tracking-wider">REPORT</span>
          </button>

          <button
            type="button"
            disabled={!nearStation}
            onClick={() => nearStation && onUseStation(nearStation)}
            aria-label="Use station"
            className={`flex h-24 w-24 flex-col items-center justify-center rounded-full border-[4px] border-[#0b0e14] shadow-2xl transition ${
              nearStation
                ? "hud-pulse bg-[#e2e8f0] text-[#0b0e14] hover:bg-white active:scale-95"
                : "cursor-not-allowed bg-[#475569]/65 text-slate-400 opacity-50"
            }`}
          >
            <Wrench className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
            <span className="mt-0.5 text-sm font-black tracking-wider">USE</span>
          </button>
        </div>
      )}
    </>
  );
}
