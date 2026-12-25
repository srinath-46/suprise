"use client";

import { useEffect, useRef } from "react";
import { Megaphone, AlertTriangle, ArrowRight } from "lucide-react";
import { sfx } from "@/lib/sfx";

export interface MeetingSplashProps {
  reason: "emergency" | "body";
  reporterName: string;
  reporterColor: string;
  victimName?: string;
  victimColor?: string;
  onComplete: () => void;
}

function MiniCrewmate({
  color,
  dead = false,
}: {
  color: string;
  dead?: boolean;
}) {
  if (dead) {
    return (
      <svg
        width="54"
        height="48"
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
      >
        {/* Fallen lower half */}
        <path
          d="M12 28 L52 28 L52 44 C52 49, 46 52, 41 52 C36 52, 34 48, 34 44 L34 40 L28 40 L28 44 C28 48, 25 52, 20 52 C15 52, 12 49, 12 44 Z"
          fill={color}
          stroke="#090d16"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Bone */}
        <path
          d="M32 10 C28 10, 26 14, 29 17 L29 28 L35 28 L35 17 C38 14, 36 10, 32 10 Z"
          fill="#f8fafc"
          stroke="#090d16"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="11" r="3.5" fill="#f8fafc" stroke="#090d16" strokeWidth="2.5" />
        <circle cx="35" cy="11" r="3.5" fill="#f8fafc" stroke="#090d16" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <svg
      width="44"
      height="52"
      viewBox="0 0 100 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)]"
    >
      <rect
        x="8"
        y="38"
        width="20"
        height="46"
        rx="9"
        fill={color}
        stroke="#090d16"
        strokeWidth="6"
      />
      <path
        d="M26 42 C26 16, 40 8, 56 8 C72 8, 86 16, 86 42 L86 95 C86 103, 79 108, 72 108 C65 108, 61 103, 61 95 L61 89 L50 89 L50 95 C50 103, 45 108, 38 108 C31 108, 26 103, 26 95 Z"
        fill={color}
        stroke="#090d16"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect
        x="45"
        y="25"
        width="43"
        height="26"
        rx="12.5"
        fill="#93e2ff"
        stroke="#090d16"
        strokeWidth="5.5"
      />
      <ellipse cx="69" cy="31" rx="8" ry="3" fill="#ffffff" fillOpacity="0.85" />
    </svg>
  );
}

export function MeetingSplash({
  reason,
  reporterName,
  reporterColor,
  victimName,
  victimColor,
  onComplete,
}: MeetingSplashProps) {
  const completedRef = useRef(false);

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const audio = sfx as typeof sfx & {
      playEmergencyAlarm?: () => void;
      playBodyReport?: () => void;
    };

    if (reason === "emergency") {
      audio.playEmergencyAlarm?.();
    } else {
      audio.playBodyReport?.();
    }

    const timer = window.setTimeout(() => {
      triggerComplete();
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reason]);

  const isEmergency = reason === "emergency";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#040711]/95 px-4 text-white select-none backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-splash-title"
    >
      {/* Dramatic Red/Orange Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: isEmergency
            ? "radial-gradient(circle at center, rgba(239,68,68,0.34) 0%, rgba(127,29,29,0.18) 42%, transparent 75%)"
            : "radial-gradient(circle at center, rgba(249,115,22,0.34) 0%, rgba(154,52,18,0.2) 42%, transparent 75%)",
        }}
      />

      {/* Comic-style Diagonal Slash Banner */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
        <div
          className="relative w-full -skew-y-2 border-y-[5px] border-[#090d16] px-6 py-7 shadow-[0_18px_50px_rgba(0,0,0,0.85)] sm:px-10 sm:py-9"
          style={{
            background: isEmergency
              ? "linear-gradient(135deg, #dc2626 0%, #ef4444 48%, #f97316 100%)"
              : "linear-gradient(135deg, #ea580c 0%, #ef4444 55%, #b91c1c 100%)",
          }}
        >
          {/* Comic speed lines overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            aria-hidden="true"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-25deg, #ffffff 0px, #ffffff 4px, transparent 4px, transparent 26px)",
            }}
          />

          <div className="relative z-10 flex flex-col items-center justify-center gap-4 text-center sm:flex-row sm:gap-6">
            {/* Icon */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-[4px] border-[#090d16] bg-[#141926] shadow-[0_6px_0_#090d16]">
              {isEmergency ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#090d16] bg-[#ef4444] shadow-inner">
                  <AlertTriangle className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
              ) : (
                <Megaphone className="h-10 w-10 text-[#fb923c]" aria-hidden="true" />
              )}
            </div>

            {/* Headline */}
            <div className="flex flex-col items-center sm:items-start">
              <span className="font-mono text-xs font-extrabold tracking-[0.26em] text-amber-100 uppercase au-text-outline-sm">
                {isEmergency ? "CAFETERIA BUTTON PRESSED" : "CRITICAL INCIDENT ALERT"}
              </span>
              <h1
                id="meeting-splash-title"
                className="mt-1 font-display text-3xl font-black tracking-wider text-white uppercase au-text-outline sm:text-5xl"
              >
                {isEmergency ? "EMERGENCY MEETING!" : "DEAD BODY REPORTED!"}
              </h1>
            </div>
          </div>
        </div>

        {/* Reporter & Victim Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4 rounded-2xl border-2 border-white/15 bg-[#141926]/90 px-6 py-4 shadow-xl">
          <div className="flex items-center gap-3">
            <MiniCrewmate color={reporterColor} />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                {isEmergency ? "CALLED BY" : "REPORTED BY"}
              </span>
              <span className="text-base font-extrabold text-white au-text-outline-sm">
                {reporterName}
              </span>
            </div>
          </div>

          {!isEmergency && victimName && (
            <>
              <div className="h-8 w-[2px] bg-white/15" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <MiniCrewmate color={victimColor ?? "#ef4444"} dead />
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] font-bold tracking-widest text-rose-400 uppercase">
                    VICTIM FOUND
                  </span>
                  <span className="text-base font-extrabold text-rose-200 au-text-outline-sm">
                    {victimName}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Proceed Button */}
        <button
          type="button"
          onClick={triggerComplete}
          className="mt-7 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-[3px] border-[#090d16] bg-white px-6 py-2.5 font-display text-sm font-black tracking-wider text-[#090d16] shadow-[0_5px_0_#94a3b8] transition hover:bg-slate-100 active:translate-y-0.5"
        >
          PROCEED TO VOTE
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
