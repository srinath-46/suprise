"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flame, X } from "lucide-react";
import { sfx } from "@/lib/sfx";

interface FuelTaskProps {
  isCompleted: boolean;
  onComplete: () => void;
  onClose: () => void;
}

const FILL_DURATION_MS = 2400;

export function FuelTask({ isCompleted, onComplete, onClose }: FuelTaskProps) {
  const [fuelLevel, setFuelLevel] = useState<number>(isCompleted ? 100 : 0);
  const [isFueling, setIsFueling] = useState<boolean>(false);
  const [done, setDone] = useState<boolean>(isCompleted);

  const fuelRef = useRef<number>(isCompleted ? 100 : 0);
  const doneRef = useRef<boolean>(isCompleted);
  const pointerDownTimeRef = useRef<number>(0);
  const wasFuelingOnDownRef = useRef<boolean>(false);
  const lastBeepStepRef = useRef<number>(0);

  useEffect(() => {
    if (!isFueling || doneRef.current) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      const next = Math.min(100, fuelRef.current + (dt / FILL_DURATION_MS) * 100);
      fuelRef.current = next;
      setFuelLevel(next);

      const step = Math.floor(next / 20);
      if (step > lastBeepStepRef.current && next < 100) {
        lastBeepStepRef.current = step;
        sfx.playKeyBeep(360 + step * 75);
      }

      if (next >= 100 && !doneRef.current) {
        doneRef.current = true;
        setDone(true);
        setIsFueling(false);
        sfx.playTaskComplete();
        onComplete();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isFueling, onComplete]);

  const handleButtonPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (doneRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerDownTimeRef.current = performance.now();
    wasFuelingOnDownRef.current = isFueling;
    if (!isFueling) {
      sfx.playKeyBeep(420);
      setIsFueling(true);
    }
  };

  const handleButtonPointerUp = () => {
    if (doneRef.current) return;
    const heldMs = performance.now() - pointerDownTimeRef.current;

    // Quick tap (< 220ms) toggles fueling for accessibility; long press stops on release
    if (heldMs < 220) {
      if (wasFuelingOnDownRef.current) {
        setIsFueling(false);
      }
    } else {
      setIsFueling(false);
    }
  };

  const handleButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (doneRef.current) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!isFueling) {
        sfx.playKeyBeep(420);
      }
      setIsFueling((prev) => !prev);
    }
  };

  const roundedPct = Math.round(fuelLevel);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Storage Fuel Engines Task"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px]"
    >
      {/* Industrial Storage Panel */}
      <div className="relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl border-4 border-[#2b2727] bg-gradient-to-b from-[#5e5656] via-[#453f3f] to-[#302b2b] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-4">
        {/* Corner Rivets */}
        <span aria-hidden="true" className="absolute left-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />
        <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 rounded-full border border-slate-900 bg-slate-300/80" />

        {/* Header */}
        <div className="mb-2 flex items-center justify-between border-b-2 border-[#231f1f] px-2 pb-1.5 sm:mb-3 sm:pb-2">
          <h2 className="font-mono text-xs font-bold tracking-widest text-red-200 drop-shadow">
            STORAGE // FUEL ENGINES
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fuel Engines task"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border-2 border-slate-500/70 bg-slate-800/80 text-slate-200 transition hover:bg-slate-700 hover:text-white sm:min-h-[44px] sm:min-w-[44px]"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Fueling Bay */}
        <div className="flex flex-row items-center justify-around gap-3 rounded-xl border-4 border-[#1b1818] bg-[#161416] p-3 shadow-inner sm:gap-5 sm:p-5">
          {/* Red Fuel Canister */}
          <div className="flex flex-col items-center">
            {/* Canister Handle & Nozzle */}
            <div className="flex w-24 items-end justify-between px-2 sm:w-28">
              <div className="h-2.5 w-7 rounded-t-md border-2 border-b-0 border-red-900 bg-red-600 sm:h-3 sm:w-8" />
              <div className="h-3 w-4 -rotate-12 rounded-t-sm border-2 border-b-0 border-slate-800 bg-amber-400 sm:h-4 sm:w-5" />
            </div>

            {/* Canister Body */}
            <div className="relative h-32 w-24 overflow-hidden rounded-2xl border-4 border-red-950 bg-gradient-to-b from-red-700 via-red-600 to-red-800 p-2 shadow-[inset_0_2px_10px_rgba(255,255,255,0.25),0_10px_25px_rgba(0,0,0,0.6)] sm:h-44 sm:w-32 sm:p-2.5">
              {/* Embossed X ribs */}
              <div className="pointer-events-none absolute inset-x-3 top-2.5 h-1 rounded-full bg-red-900/50" />

              {/* Sight-Glass Fuel Gauge */}
              <div className="relative mx-auto mt-2 flex h-24 w-12 flex-col justify-end overflow-hidden rounded-lg border-2 border-slate-900 bg-[#0d1117] shadow-inner sm:mt-3 sm:h-32 sm:w-14">
                {/* Liquid Fill */}
                <div
                  style={{ height: `${fuelLevel}%` }}
                  className={`w-full transition-[background-color] ${
                    done
                      ? "bg-gradient-to-t from-emerald-600 to-emerald-400"
                      : "bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-300"
                  }`}
                />

                {/* Gauge Tick Marks */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-between py-2">
                  <span className="h-0.5 w-3 bg-slate-400/60" />
                  <span className="h-0.5 w-4 bg-slate-300/70" />
                  <span className="h-0.5 w-3 bg-slate-400/60" />
                  <span className="h-0.5 w-4 bg-slate-300/70" />
                </div>
              </div>
            </div>

            <span className="mt-2 font-mono text-sm font-extrabold tracking-wider text-amber-300">
              {roundedPct}%
            </span>
          </div>

          {/* Control Column */}
          <div className="flex flex-col items-center gap-3">
            {/* Status LED */}
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  done
                    ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                    : isFueling
                    ? "animate-pulse bg-amber-400 shadow-[0_0_8px_#fbbf24]"
                    : "bg-red-500"
                }`}
              />
              <span className={done ? "text-emerald-300" : "text-slate-200"}>
                {done ? "TANK FULL" : isFueling ? "FUELING..." : "READY"}
              </span>
            </div>

            {/* Large Round HOLD TO FUEL Button */}
            <button
              type="button"
              disabled={done}
              onPointerDown={handleButtonPointerDown}
              onPointerUp={handleButtonPointerUp}
              onPointerCancel={handleButtonPointerUp}
              onKeyDown={handleButtonKeyDown}
              aria-pressed={isFueling}
              className={`flex h-28 w-28 touch-none select-none flex-col items-center justify-center rounded-full border-4 font-mono text-xs font-extrabold tracking-wider shadow-lg transition active:scale-95 ${
                done
                  ? "cursor-default border-emerald-700 bg-emerald-600/30 text-emerald-200"
                  : isFueling
                  ? "border-amber-200 bg-gradient-to-b from-amber-400 to-orange-600 text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.7)]"
                  : "border-red-300/80 bg-gradient-to-b from-red-500 to-red-700 text-white hover:from-red-400 hover:to-red-600"
              }`}
            >
              {done ? (
                <>
                  <CheckCircle2 className="mb-1 h-7 w-7" />
                  <span>FULL</span>
                </>
              ) : (
                <>
                  <Flame className="mb-1 h-6 w-6" />
                  <span className="px-2 text-center leading-tight">
                    HOLD TO FUEL
                  </span>
                </>
              )}
            </button>

            <p className="max-w-[160px] text-center font-mono text-[10px] text-slate-400">
              Hold button or tap to toggle fueling
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between px-1">
          <span className="font-mono text-[11px] text-slate-300">
            ENGINE FUEL: {roundedPct}%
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
