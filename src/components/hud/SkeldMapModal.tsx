"use client";

import { X } from "lucide-react";
import { TaskId } from "@/config/missionConfig";
import { MAP_HEIGHT, MAP_WIDTH } from "@/game/skeldMap";

interface SkeldMapModalProps {
  completedTasks: TaskId[];
  playerPos?: { x: number; y: number };
  playerColor?: string;
  onSelectTask: (task: TaskId) => void;
  onClose: () => void;
}

const ROOMS = [
  { id: "cafeteria", label: "CAFETERIA", x: 50, y: 24, w: 23, h: 24, task: null as TaskId | null },
  { id: "medbay", label: "MEDBAY", x: 19, y: 26, w: 15, h: 20, task: "medbay" as TaskId },
  { id: "security", label: "SECURITY", x: 12, y: 56, w: 13, h: 18, task: "memories" as TaskId },
  { id: "electrical", label: "ELECTRICAL", x: 31, y: 74, w: 16, h: 20, task: "wiring" as TaskId },
  { id: "admin", label: "ADMIN", x: 62, y: 55, w: 16, h: 18, task: "admin" as TaskId },
  { id: "storage", label: "STORAGE", x: 50, y: 78, w: 20, h: 18, task: "storage" as TaskId },
  { id: "navigation", label: "NAVIGATION", x: 84, y: 25, w: 16, h: 22, task: "navigation" as TaskId },
];

export function SkeldMapModal({
  completedTasks,
  playerPos,
  playerColor = "#ec4899",
  onClose,
}: SkeldMapModalProps) {
  const pxPct = playerPos ? Math.max(4, Math.min(96, (playerPos.x / MAP_WIDTH) * 100)) : 50;
  const pyPct = playerPos ? Math.max(6, Math.min(94, (playerPos.y / MAP_HEIGHT) * 100)) : 30;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040711]/85 p-2 backdrop-blur-sm sm:p-4">
      <div className="max-h-[94dvh] w-[min(92vw,calc(68dvh*1.6))] max-w-2xl rounded-2xl border-[4px] border-[#0b0e14] bg-[#163759] p-2.5 shadow-2xl sm:border-[5px] sm:p-4">
        <div className="mb-1.5 flex items-center justify-between px-1 sm:mb-3">
          <h2 className="text-sm font-extrabold tracking-wider text-white au-text-outline-sm sm:text-lg">
            THE SKELD — SHIP MAP
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Skeld Map"
            className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-[#0b0e14] bg-[#8b9bb4] text-[#0b0e14] hover:bg-white sm:h-10 sm:w-10"
          >
            <X className="h-4 w-4 stroke-[2.8] sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Authentic Blue Wireframe Map */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-[4px] border-[#0b0e14] bg-[#0a233d]">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1="50" y1="24" x2="19" y2="26" stroke="#2c6ea8" strokeWidth="4" />
            <line x1="19" y1="26" x2="12" y2="56" stroke="#2c6ea8" strokeWidth="4" />
            <line x1="19" y1="44" x2="31" y2="74" stroke="#2c6ea8" strokeWidth="4" />
            <line x1="50" y1="24" x2="50" y2="78" stroke="#2c6ea8" strokeWidth="4" />
            <line x1="50" y1="55" x2="62" y2="55" stroke="#2c6ea8" strokeWidth="4" />
            <line x1="50" y1="24" x2="84" y2="25" stroke="#2c6ea8" strokeWidth="4" />
          </svg>

          {ROOMS.map((room) => {
            const isTaskRoom = room.task !== null;
            const isDone = room.task ? completedTasks.includes(room.task) : false;

            return (
              <div
                key={room.id}
                style={{
                  left: `${room.x - room.w / 2}%`,
                  top: `${room.y - room.h / 2}%`,
                  width: `${room.w}%`,
                  height: `${room.h}%`,
                }}
                className="absolute flex flex-col items-center justify-center rounded-md border-[3px] border-[#3898e0] bg-[#123c66]/90 p-1 text-center"
              >
                <span className="text-[9px] font-bold tracking-wide text-white au-text-outline-sm md:text-[11px]">
                  {room.label}
                </span>
                {isTaskRoom && !isDone && (
                  <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0b0e14] bg-[#f5c451] text-[11px] font-black text-[#0b0e14]">
                    !
                  </span>
                )}
                {isDone && (
                  <span className="mt-0.5 text-[9px] font-extrabold text-[#38d94b] au-text-outline-sm">
                    DONE
                  </span>
                )}
              </div>
            );
          })}

          {/* Live Player Position Marker */}
          {playerPos && (
            <div
              style={{ left: `${pxPct}%`, top: `${pyPct}%` }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              title="You are here"
            >
              <span
                className="block h-5 w-5 rounded-full border-[3px] border-white shadow-lg motion-safe:animate-pulse"
                style={{ backgroundColor: playerColor }}
              />
            </div>
          )}
        </div>

        <p className="mt-2.5 text-center text-xs font-bold text-cyan-100 au-text-outline-sm">
          You are the glowing marker! Walk to yellow [!] rooms and press USE.
        </p>
      </div>
    </div>
  );
}
