"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Rocket, X } from "lucide-react";
import { sfx } from "@/lib/sfx";

interface ChartCourseTaskProps {
  isCompleted: boolean;
  onComplete: () => void;
  onClose: () => void;
}

interface Waypoint {
  id: number;
  label: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
}

const WAYPOINTS: Waypoint[] = [
  { id: 1, label: "WP-01", x: 14, y: 74 },
  { id: 2, label: "WP-02", x: 38, y: 30 },
  { id: 3, label: "WP-03", x: 64, y: 66 },
  { id: 4, label: "2027", x: 86, y: 24 },
];

export function ChartCourseTask({
  isCompleted,
  onComplete,
  onClose,
}: ChartCourseTaskProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [reachedStep, setReachedStep] = useState<number>(isCompleted ? 4 : 1);
  const [dragging, setDragging] = useState(false);
  const [shipPos, setShipPos] = useState<{ x: number; y: number }>(
    isCompleted
      ? { x: WAYPOINTS[3].x, y: WAYPOINTS[3].y }
      : { x: WAYPOINTS[0].x, y: WAYPOINTS[0].y }
  );
  const [done, setDone] = useState(isCompleted);
  const [status, setStatus] = useState(
    isCompleted
      ? "COURSE LOCKED FOR 2027!"
      : "PLOT COURSE: GUIDE SHIP THROUGH WAYPOINTS 1 → 4"
  );

  const advanceToWaypoint = (wp: Waypoint) => {
    if (done) return;
    const expectedId = reachedStep + 1;

    if (wp.id === expectedId) {
      setReachedStep(wp.id);
      setShipPos({ x: wp.x, y: wp.y });

      if (wp.id === WAYPOINTS.length) {
        sfx.playTaskComplete();
        setDone(true);
        setDragging(false);
        setStatus("COURSE LOCKED FOR 2027!");
        onComplete();
      } else {
        sfx.playKeyBeep(560 + wp.id * 110);
        setStatus(`WAYPOINT ${wp.id} LOCKED — PROCEED TO ${wp.id + 1}`);
      }
    } else if (wp.id > expectedId) {
      sfx.playError();
      setStatus(`FOLLOW ROUTE IN ORDER — NEXT: WAYPOINT ${expectedId}`);
    }
  };

  const getChartPercent = (clientX: number, clientY: number) => {
    if (!chartRef.current) return null;
    const rect = chartRef.current.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const pos = getChartPercent(e.clientX, e.clientY);
    if (pos) {
      setShipPos(pos);
      checkWaypointHit(pos);
    }
  };

  const checkWaypointHit = (pos: { x: number; y: number }) => {
    const nextWp = WAYPOINTS.find((w) => w.id === reachedStep + 1);
    if (!nextWp) return;
    const dist = Math.hypot(pos.x - nextWp.x, pos.y - nextWp.y);
    if (dist <= 11) {
      advanceToWaypoint(nextWp);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || done) return;
    const pos = getChartPercent(e.clientX, e.clientY);
    if (!pos) return;
    setShipPos(pos);
    checkWaypointHit(pos);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (!done) {
      const currentWp = WAYPOINTS[reachedStep - 1];
      if (currentWp) {
        setShipPos({ x: currentWp.x, y: currentWp.y });
      }
    }
  };

  // Compute rotation angle toward next waypoint
  const nextWp = WAYPOINTS[Math.min(reachedStep, WAYPOINTS.length - 1)];
  const prevWp = WAYPOINTS[Math.max(0, reachedStep - 1)];
  const angleDeg =
    (Math.atan2(nextWp.y - prevWp.y, nextWp.x - prevWp.x) * 180) / Math.PI + 45;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Chart Course Task"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px]"
    >
      {/* Navigation Console */}
      <div className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl border-4 border-[#1c2b3a] bg-gradient-to-b from-[#3c4d63] via-[#2a3647] to-[#1e2633] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-4">
        {/* Corner Rivets */}
        <span aria-hidden="true" className="absolute left-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />

        {/* Header */}
        <div className="mb-2 flex items-center justify-between border-b-2 border-[#16202c] px-2 pb-1.5 sm:mb-3 sm:pb-2">
          <h2 className="font-mono text-xs font-bold tracking-widest text-cyan-200 drop-shadow">
            NAVIGATION // CHART COURSE
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Navigation task"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border-2 border-slate-500/70 bg-slate-800/80 text-slate-200 transition hover:bg-slate-700 hover:text-white sm:min-h-[44px] sm:min-w-[44px]"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Status Readout */}
        <div className="mb-2 rounded-lg border-2 border-[#0b2538] bg-[#061523] px-3 py-1 text-center font-mono text-[10px] font-bold tracking-wider text-cyan-300 sm:mb-3 sm:py-1.5 sm:text-[11px]">
          {status}
        </div>

        {/* Blue Star-Chart Screen */}
        <div
          ref={chartRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative h-44 w-full touch-none select-none overflow-hidden rounded-xl border-4 border-[#0e2235] bg-[radial-gradient(circle_at_50%_45%,#0f3557_0%,#071b2e_65%,#040e1a_100%)] shadow-inner lg:h-60"
        >
          {/* Subtle Blueprint Grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(56,232,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,232,255,0.28) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          {/* Starfield Dots */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="absolute left-[10%] top-[18%] h-1 w-1 rounded-full bg-cyan-200/70" />
            <span className="absolute left-[25%] top-[52%] h-1.5 w-1.5 rounded-full bg-white/60" />
            <span className="absolute left-[48%] top-[16%] h-1 w-1 rounded-full bg-cyan-300/70" />
            <span className="absolute left-[56%] top-[82%] h-1 w-1 rounded-full bg-white/50" />
            <span className="absolute left-[78%] top-[46%] h-1.5 w-1.5 rounded-full bg-cyan-200/70" />
            <span className="absolute left-[90%] top-[74%] h-1 w-1 rounded-full bg-white/60" />
          </div>

          {/* Dotted Route Line + Completed Segments */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Full dotted trajectory */}
            <polyline
              points={WAYPOINTS.map((w) => `${w.x},${w.y}`).join(" ")}
              fill="none"
              stroke="rgba(56, 232, 255, 0.45)"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Highlighted completed trajectory */}
            {reachedStep > 1 && (
              <polyline
                points={WAYPOINTS.slice(0, reachedStep)
                  .map((w) => `${w.x},${w.y}`)
                  .join(" ")}
                fill="none"
                stroke="#39e75f"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {/* 4 Waypoint Nodes */}
          {WAYPOINTS.map((wp) => {
            const isVisited = wp.id <= reachedStep;
            const isNext = !done && wp.id === reachedStep + 1;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  advanceToWaypoint(wp);
                }}
                aria-label={`Waypoint ${wp.id} (${wp.label})`}
                style={{ left: `${wp.x}%`, top: `${wp.y}%` }}
                className={`absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-mono text-xs font-extrabold transition ${
                  isVisited
                    ? "border-emerald-300 bg-emerald-500/30 text-emerald-200 shadow-[0_0_14px_rgba(57,231,95,0.6)]"
                    : isNext
                    ? "animate-pulse border-cyan-300 bg-cyan-400/25 text-cyan-100 shadow-[0_0_16px_rgba(56,232,255,0.7)]"
                    : "border-cyan-500/50 bg-[#0b2740]/85 text-cyan-300/80 hover:border-cyan-300"
                }`}
              >
                {wp.id}
                <span className="pointer-events-none absolute -bottom-5 whitespace-nowrap font-mono text-[9px] font-bold tracking-wider text-cyan-200/80">
                  {wp.label}
                </span>
              </button>
            );
          })}

          {/* Mini Spaceship Marker */}
          <div
            aria-hidden="true"
            style={{
              left: `${shipPos.x}%`,
              top: `${shipPos.y}%`,
              transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
            }}
            className={`pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/80 bg-cyan-400/90 text-slate-950 shadow-[0_0_16px_rgba(56,232,255,0.9)] ${
              dragging ? "scale-110" : "transition-all duration-300"
            }`}
          >
            <Rocket className="h-4 w-4" />
          </div>
        </div>

        {/* Footer / Completion Banner */}
        <div className="mt-3 flex items-center justify-between px-1">
          <span className="font-mono text-[11px] text-slate-300">
            WAYPOINTS: {reachedStep}/{WAYPOINTS.length}
          </span>
          {done && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              TASK COMPLETED
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
