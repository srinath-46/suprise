"use client";

import { AlertTriangle, X } from "lucide-react";
import { MISSION_CONFIG } from "@/config/missionConfig";

interface EmergencyBannerProps {
  onClose: () => void;
}

export function EmergencyBanner({ onClose }: EmergencyBannerProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border-4 border-red-500 bg-[#1c0b12] p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-red-400 bg-red-500/20">
          <AlertTriangle className="h-8 w-8 text-red-400" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-extrabold tracking-wider text-red-400">
          EMERGENCY MEETING!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">
          Alert for <span className="font-bold text-white">{MISSION_CONFIG.crewmateName}</span>:
          2027 is arriving fast! Complete all 3 ship tasks to unlock your New Year surprise.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-red-400 bg-red-500/20 px-5 font-mono text-xs font-bold text-red-200 transition hover:bg-red-500/35"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          BACK TO TASKS
        </button>
      </div>
    </div>
  );
}
