"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";
import { sfx } from "@/lib/sfx";

interface KeypadLockProps {
  onUnlock: () => void;
}

export function KeypadLock({ onUnlock }: KeypadLockProps) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "granted">("idle");

  const handleDigit = (digit: string) => {
    if (status === "granted") return;
    if (code.length >= 4) return;
    sfx.playKeyBeep(640 + Number(digit) * 35);
    const next = code + digit;
    setCode(next);
    setStatus("idle");

    if (next.length === 4) {
      if (next === MISSION_CONFIG.passcode) {
        setStatus("granted");
        sfx.playTaskComplete();
        setTimeout(() => onUnlock(), 650);
      } else {
        setStatus("error");
        sfx.playError();
        setTimeout(() => {
          setCode("");
          setStatus("idle");
        }, 550);
      }
    }
  };

  const handleClear = () => {
    sfx.playKeyBeep(420);
    setCode("");
    setStatus("idle");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key);
      } else if (e.key === "Backspace" || e.key === "Escape") {
        handleClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050814]/95 p-2 backdrop-blur-md sm:p-4">
      <div className="w-full max-w-xs rounded-2xl border-4 border-slate-600 bg-[#1a2234] p-3.5 shadow-2xl sm:max-w-sm sm:p-6">
        {/* Header */}
        <div className="mb-2.5 flex items-center justify-between border-b border-slate-700 pb-2 sm:mb-4 sm:pb-3">
          <div className="flex items-center gap-2">
            {status === "granted" ? (
              <ShieldCheck className="h-5 w-5 text-[#39e75f]" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-[#38e8ff]" aria-hidden="true" />
            )}
            <span className="font-mono text-xs font-bold tracking-widest text-slate-300">
              SKELD AIRLOCK // 2027
            </span>
          </div>
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              status === "granted"
                ? "bg-[#39e75f]"
                : status === "error"
                  ? "bg-red-500"
                  : "bg-[#38e8ff]"
            }`}
          />
        </div>

        {/* LED Screen */}
        <div
          className={`mb-2.5 rounded-xl border-2 px-3 py-1.5 text-center font-mono transition-colors sm:mb-4 sm:px-4 sm:py-3 ${
            status === "granted"
              ? "border-[#39e75f] bg-[#0b2914] text-[#39e75f]"
              : status === "error"
                ? "border-red-500 bg-red-950/60 text-red-400"
                : "border-cyan-500/50 bg-[#081321] text-[#38e8ff]"
          }`}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-80 sm:text-xs">
            {status === "granted"
              ? "ACCESS GRANTED"
              : status === "error"
                ? "INVALID CODE"
                : "ENTER PASSCODE"}
          </div>
          <div className="mt-0.5 text-2xl font-bold tracking-[0.45em] sm:mt-1 sm:text-3xl">
            {code.padEnd(4, "•")}
          </div>
        </div>

        {/* Keypad Grid */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "C") handleClear();
                else if (key === "OK") {
                  if (code === MISSION_CONFIG.passcode) {
                    setStatus("granted");
                    sfx.playTaskComplete();
                    setTimeout(() => onUnlock(), 500);
                  } else {
                    setStatus("error");
                    sfx.playError();
                    setTimeout(() => setCode(""), 450);
                  }
                } else handleDigit(key);
              }}
              className={`min-h-[40px] rounded-xl border-2 font-mono text-base font-bold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#38e8ff] sm:min-h-[52px] sm:text-lg ${
                key === "C"
                  ? "border-red-500/40 bg-red-950/40 text-red-300 hover:bg-red-900/50"
                  : key === "OK"
                    ? "border-[#39e75f]/40 bg-emerald-950/40 text-[#39e75f] hover:bg-emerald-900/50"
                    : "border-slate-600 bg-slate-800/90 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-700"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <p className="mt-4 text-center font-mono text-xs text-slate-400">
          {MISSION_CONFIG.passcodeHint}
        </p>
      </div>
    </div>
  );
}
