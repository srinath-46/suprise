"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { sfx } from "@/lib/sfx";

interface WiringTaskProps {
  isCompleted: boolean;
  onComplete: () => void;
  onClose: () => void;
}

interface WireColor {
  id: string;
  label: string;
  hex: string;
}

const WIRES: WireColor[] = [
  { id: "red", label: "Red", hex: "#ef4444" },
  { id: "blue", label: "Blue", hex: "#38e8ff" },
  { id: "yellow", label: "Yellow", hex: "#f5c451" },
  { id: "pink", label: "Pink", hex: "#ec4899" },
];

export function WiringTask({ isCompleted, onComplete, onClose }: WiringTaskProps) {
  const rightOrder = useMemo(() => ["yellow", "red", "pink", "blue"], []);
  const panelRef = useRef<HTMLDivElement>(null);
  const rightRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [connected, setConnected] = useState<string[]>(
    isCompleted ? WIRES.map((w) => w.id) : []
  );

  const connectWire = (wireId: string) => {
    if (connected.includes(wireId)) return;
    sfx.playKeyBeep(880);
    const next = [...connected, wireId];
    setConnected(next);
    setSelectedLeft(null);
    if (next.length === WIRES.length) {
      sfx.playTaskComplete();
      onComplete();
    }
  };

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft) return;
    if (selectedLeft === rightId) {
      connectWire(rightId);
    } else {
      sfx.playError();
      setSelectedLeft(null);
    }
  };

  const getPanelCoords = (clientX: number, clientY: number) => {
    if (!panelRef.current) return null;
    const rect = panelRef.current.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const handleLeftPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    wireId: string
  ) => {
    if (connected.includes(wireId)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    sfx.playKeyBeep(540);
    setSelectedLeft(wireId);
    setDraggingId(wireId);
    const coords = getPanelCoords(e.clientX, e.clientY);
    if (coords) setDragPos(coords);
  };

  const handleLeftPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    const coords = getPanelCoords(e.clientX, e.clientY);
    if (coords) setDragPos(coords);
  };

  const handleLeftPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    const activeId = draggingId;
    setDraggingId(null);
    setDragPos(null);

    // Hit-test right terminal bounding boxes for reliable pointer drop
    for (const rightId of rightOrder) {
      const btn = rightRefs.current[rightId];
      if (!btn) continue;
      const r = btn.getBoundingClientRect();
      if (
        e.clientX >= r.left - 8 &&
        e.clientX <= r.right + 8 &&
        e.clientY >= r.top - 8 &&
        e.clientY <= r.bottom + 8
      ) {
        if (rightId === activeId) {
          connectWire(activeId);
        } else {
          sfx.playError();
          setSelectedLeft(null);
        }
        return;
      }
    }
  };

  const getLeftY = (idx: number) => 14 + idx * 24;
  const getRightY = (idx: number) => 14 + idx * 24;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Electrical Fix Wiring Task"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-2 backdrop-blur-[2px] lg:p-3"
    >
      {/* Brushed-Metal Electrical Panel */}
      <div className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl border-4 border-[#2b313c] bg-gradient-to-b from-[#697282] via-[#4b5362] to-[#363d49] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] lg:p-4">
        {/* Corner Rivets */}
        <span aria-hidden="true" className="absolute left-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />

        {/* Header */}
        <div className="mb-1.5 flex items-center justify-between border-b-2 border-[#2b313c] px-2 pb-1 lg:mb-3 lg:pb-2">
          <h2 className="font-mono text-xs font-bold tracking-widest text-slate-100 drop-shadow">
            ELECTRICAL // FIX WIRING
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wiring task"
            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border-2 border-slate-500/70 bg-slate-800/80 text-slate-200 transition hover:bg-slate-700 hover:text-white lg:min-h-[44px] lg:min-w-[44px]"
          >
            <X className="h-4 w-4 lg:h-5 lg:w-5" />
          </button>
        </div>

        <p className="mb-1.5 px-1 font-mono text-[10px] font-semibold text-slate-200 lg:mb-3 lg:text-[11px]">
          Drag each wire across (or tap left then right) to restore 2027 power.
        </p>

        {/* Recessed Electrical Bay */}
        <div
          ref={panelRef}
          className="relative touch-none select-none overflow-hidden rounded-xl border-4 border-[#1f242e] bg-[#12161f] p-2 shadow-inner lg:p-4"
        >
          {/* SVG Wires (Bezier Curves) */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {connected.map((id) => {
              const leftIdx = WIRES.findIndex((w) => w.id === id);
              const rightIdx = rightOrder.indexOf(id);
              const color = WIRES[leftIdx].hex;
              const y1 = getLeftY(leftIdx);
              const y2 = getRightY(rightIdx);
              const d = `M 16 ${y1} C 45 ${y1}, 55 ${y2}, 84 ${y2}`;
              return (
                <g key={id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Live Dragging Wire */}
            {draggingId && dragPos && (
              (() => {
                const leftIdx = WIRES.findIndex((w) => w.id === draggingId);
                const color = WIRES[leftIdx]?.hex ?? "#ffffff";
                const y1 = getLeftY(leftIdx);
                const midX = (16 + dragPos.x) / 2;
                const d = `M 16 ${y1} C ${midX} ${y1}, ${midX} ${dragPos.y}, ${dragPos.x} ${dragPos.y}`;
                return (
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                );
              })()
            )}
          </svg>

          <div className="relative z-10 flex justify-between gap-6">
            {/* Left Copper/Brass Terminals */}
            <div className="flex flex-col gap-1.5 lg:gap-3">
              {WIRES.map((wire) => {
                const isDone = connected.includes(wire.id);
                const isSelected = selectedLeft === wire.id;
                return (
                  <div
                    key={wire.id}
                    className="rounded-lg border-2 border-[#78350f] bg-gradient-to-b from-[#d97706] to-[#92400e] p-1 shadow"
                  >
                    <button
                      type="button"
                      disabled={isDone}
                      onPointerDown={(e) => handleLeftPointerDown(e, wire.id)}
                      onPointerMove={handleLeftPointerMove}
                      onPointerUp={handleLeftPointerUp}
                      onPointerCancel={handleLeftPointerUp}
                      onClick={() => {
                        if (!isDone) {
                          sfx.playKeyBeep(540);
                          setSelectedLeft(wire.id);
                        }
                      }}
                      aria-label={`Left ${wire.label} wire`}
                      className={`flex min-h-[30px] min-w-[44px] cursor-grab items-center justify-center rounded border-2 transition active:cursor-grabbing lg:min-h-[44px] lg:min-w-[52px] ${
                        isSelected
                          ? "scale-105 border-white shadow-[0_0_12px_rgba(255,255,255,0.6)]"
                          : isDone
                            ? "border-black/40 opacity-85"
                            : "border-black/60 hover:border-white"
                      }`}
                      style={{ backgroundColor: wire.hex }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full border border-black/40 bg-white/85" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Right Copper/Brass Terminals + Indicator Lights */}
            <div className="flex flex-col gap-1.5 lg:gap-3">
              {rightOrder.map((id) => {
                const wire = WIRES.find((w) => w.id === id)!;
                const isDone = connected.includes(id);
                return (
                  <div key={id} className="relative flex items-center gap-2">
                    {/* Indicator Light */}
                    <span
                      aria-label={isDone ? `${wire.label} connected` : `${wire.label} disconnected`}
                      className={`h-3.5 w-3.5 rounded-full border-2 border-black/80 transition ${
                        isDone
                          ? "bg-[#39e75f] shadow-[0_0_10px_#39e75f]"
                          : "bg-slate-800"
                      }`}
                    />
                    <div className="rounded-lg border-2 border-[#78350f] bg-gradient-to-b from-[#d97706] to-[#92400e] p-1 shadow">
                      <button
                        ref={(el) => {
                          rightRefs.current[id] = el;
                        }}
                        type="button"
                        disabled={isDone}
                        onClick={() => handleRightClick(id)}
                        aria-label={`Right ${wire.label} wire`}
                        className={`flex min-h-[30px] min-w-[44px] items-center justify-center rounded border-2 transition lg:min-h-[44px] lg:min-w-[52px] ${
                          isDone
                            ? "border-[#39e75f] opacity-90"
                            : "border-black/60 hover:border-white"
                        }`}
                        style={{ backgroundColor: wire.hex }}
                      >
                        <span className="h-2.5 w-2.5 rounded-full border border-black/40 bg-white/85" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {connected.length === WIRES.length && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border-2 border-[#39e75f]/60 bg-[#0b2613] py-2 font-mono text-xs font-bold text-[#39e75f]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            POWER RESTORED — 2027 LIGHTS ONLINE!
          </div>
        )}
      </div>
    </div>
  );
}
