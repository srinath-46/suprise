"use client";

import { useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";
import { sfx } from "@/lib/sfx";

interface CardSwipeTaskProps {
  isCompleted: boolean;
  onComplete: () => void;
  onClose: () => void;
}

export function CardSwipeTask({ isCompleted, onComplete, onClose }: CardSwipeTaskProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [cardInserted, setCardInserted] = useState(isCompleted);
  const [cardX, setCardX] = useState(isCompleted ? 100 : 0);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState(
    isCompleted ? "ACCEPTED. THANK YOU!" : "PLEASE INSERT CARD"
  );
  const [lightState, setLightState] = useState<"idle" | "error" | "success">(
    isCompleted ? "success" : "idle"
  );
  const startTimeRef = useRef<number>(0);

  const handleInsertCard = () => {
    if (isCompleted || cardInserted) return;
    sfx.playKeyBeep(660);
    setCardInserted(true);
    setCardX(0);
    setLightState("idle");
    setStatus("PLEASE SWIPE CARD");
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompleted || !cardInserted) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setLightState("idle");
    startTimeRef.current = performance.now();
    setStatus("SWIPING...");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setCardX(pct);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const elapsed = performance.now() - startTimeRef.current;

    if (cardX < 82) {
      sfx.playError();
      setLightState("error");
      setStatus("BAD READ. TRY AGAIN");
      setCardX(0);
    } else if (elapsed < 220) {
      sfx.playError();
      setLightState("error");
      setStatus("TOO FAST. TRY AGAIN");
      setCardX(0);
    } else if (elapsed > 1400) {
      sfx.playError();
      setLightState("error");
      setStatus("TOO SLOW. TRY AGAIN");
      setCardX(0);
    } else {
      sfx.playTaskComplete();
      setLightState("success");
      setStatus("ACCEPTED. THANK YOU!");
      setCardX(100);
      onComplete();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Swipe Card Task"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px]"
    >
      <div className="relative max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border-4 border-[#272d38] bg-[#1a202c] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        {/* Top Close Bar */}
        <div className="flex items-center justify-between border-b-2 border-[#2d3544] bg-[#232a36] px-3 py-1.5 sm:px-4 sm:py-2">
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300">
            ADMIN // SWIPE CARD
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Card Swipe"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border-2 border-slate-500/60 bg-slate-700/70 text-slate-200 transition hover:bg-slate-600 hover:text-white sm:min-h-[44px] sm:min-w-[44px]"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        {/* Side-by-side Reader & Wallet on mobile landscape */}
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Metallic Card-Reader Housing */}
          <div className="relative border-b-4 border-[#1f242d] bg-gradient-to-b from-[#7b8494] via-[#5c6575] to-[#434b59] p-3 shadow-inner sm:border-b-0 sm:border-r-4 sm:p-4">
          {/* Corner Rivets */}
          <span aria-hidden="true" className="absolute left-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-800 bg-slate-300/80 shadow-inner" />
          <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border border-slate-800 bg-slate-300/80 shadow-inner" />
          <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 rounded-full border border-slate-800 bg-slate-300/80 shadow-inner" />
          <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 rounded-full border border-slate-800 bg-slate-300/80 shadow-inner" />

          {/* LED Screen + Red/Green Indicator Lights */}
          <div className="mx-2 flex items-center gap-3 rounded-xl border-4 border-[#2b313c] bg-[#1e232c] p-2.5 shadow-inner">
            {/* 3-line LED Status Screen */}
            <div
              className={`flex min-h-[60px] flex-1 flex-col justify-center rounded-lg border-2 px-3 py-1.5 font-mono text-xs font-bold tracking-wider shadow-inner ${
                lightState === "error"
                  ? "border-red-900/80 bg-[#1a0808] text-red-400"
                  : "border-emerald-950 bg-[#06180e] text-[#39e75f]"
              }`}
            >
              <div className="text-[10px] opacity-70">CARD READER v2.7</div>
              <div className="text-sm leading-tight">{status}</div>
              <div className="text-[10px] opacity-70">
                {isCompleted
                  ? "ACCESS GRANTED: 2027"
                  : cardInserted
                    ? "DRAG CARD LEFT TO RIGHT >>>"
                    : "TAP ID IN WALLET BELOW"}
              </div>
            </div>

            {/* Red & Green Indicator Lights */}
            <div className="flex flex-col gap-2.5 pr-1">
              <div className="flex items-center gap-1.5">
                <span
                  aria-label={lightState === "error" ? "Red error light on" : "Red light off"}
                  className={`h-4 w-4 rounded-full border-2 border-black/70 transition ${
                    lightState === "error"
                      ? "bg-red-500 shadow-[0_0_12px_#ef4444]"
                      : "bg-red-950"
                  }`}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  aria-label={lightState === "success" ? "Green accepted light on" : "Green light off"}
                  className={`h-4 w-4 rounded-full border-2 border-black/70 transition ${
                    lightState === "success"
                      ? "bg-[#39e75f] shadow-[0_0_12px_#39e75f]"
                      : "bg-emerald-950"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Card Reader Swipe Slot */}
          <div
            ref={trackRef}
            className="relative mt-2.5 h-24 touch-none select-none overflow-hidden rounded-xl border-2 border-[#2a303b] bg-[#2a313d] p-2 shadow-inner sm:mt-3"
          >
            {/* Dark physical slot groove */}
            <div className="absolute inset-x-3 top-1/2 h-3 -translate-y-1/2 rounded-full border border-black/70 bg-[#0b0f16] shadow-inner" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-mono text-[11px] font-bold tracking-[0.35em] text-slate-500/60"
            >
              &gt;&gt;&gt; SWIPE &gt;&gt;&gt;
            </div>

            {cardInserted ? (
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ left: `calc(${cardX * 0.62}% + 8px)` }}
                className="absolute top-3.5 flex h-20 w-32 cursor-grab flex-col justify-between rounded-lg border-2 border-cyan-200 bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-700 p-2 shadow-xl active:cursor-grabbing"
              >
                <div className="h-2.5 w-full rounded-sm bg-slate-950/85" />
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-cyan-200/60 bg-cyan-950/50">
                    <span className="h-3.5 w-4 rounded-sm bg-cyan-200/90" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="font-mono text-[8px] font-bold tracking-wider text-cyan-100">
                      SKELD ID
                    </div>
                    <div className="truncate font-display text-[11px] font-bold text-white">
                      {MISSION_CONFIG.crewmateName}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="rounded-md bg-black/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-300">
                  SLOT EMPTY
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dark-Brown Leather Wallet */}
        <div className="flex items-center bg-[#141821] p-3 sm:p-4">
          <div className="relative w-full rounded-2xl border-4 border-[#2b180c] bg-gradient-to-b from-[#5c361d] via-[#4a2b16] to-[#382010] p-2.5 shadow-[inset_0_2px_8px_rgba(255,255,255,0.12)] sm:p-3">
            {/* Stitched leather trim */}
            <div className="rounded-xl border-2 border-dashed border-[#8a5836]/70 p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold tracking-wider text-[#d9b08c]">
                <span>CREWMATE WALLET</span>
                <span>{cardInserted ? "CARD IN SLOT" : "TAP CARD TO INSERT"}</span>
              </div>

              {!cardInserted ? (
                <button
                  type="button"
                  onClick={handleInsertCard}
                  className="flex min-h-[56px] w-full items-center justify-between rounded-xl border-2 border-cyan-200 bg-gradient-to-r from-cyan-500 via-sky-600 to-blue-700 px-3.5 py-2 text-left shadow-lg transition hover:brightness-110 active:scale-[0.99]"
                >
                  <div>
                    <div className="font-mono text-[10px] font-bold text-cyan-100">
                      SKELD CREW ID // 2027
                    </div>
                    <div className="font-display text-sm font-bold text-white">
                      {MISSION_CONFIG.crewmateName}
                    </div>
                  </div>
                  <span className="rounded-lg bg-black/30 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-100">
                    INSERT &uarr;
                  </span>
                </button>
              ) : (
                <div className="flex min-h-[56px] items-center justify-center rounded-xl border-2 border-[#2a170b] bg-[#2a170b]/70 font-mono text-xs text-[#c79e79]">
                  {isCompleted ? (
                    <span className="flex items-center gap-1.5 font-bold text-[#39e75f]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      CARD ACCEPTED
                    </span>
                  ) : (
                    "CARD READY IN READER SLOT"
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
