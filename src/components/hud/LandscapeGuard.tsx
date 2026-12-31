"use client";

import { useEffect, useState } from "react";
import { RotateCw, Maximize2 } from "lucide-react";

export function LandscapeGuard() {
  const [showRotatePrompt, setShowRotatePrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const isPortrait = window.innerHeight > window.innerWidth;
      const isMobileOrTouch =
        window.innerWidth <= 900 ||
        (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
      setShowRotatePrompt(isPortrait && isMobileOrTouch);
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  const handleFullscreenLandscape = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (lockType: "landscape") => Promise<void>;
      };
      if (orientation?.lock) {
        await orientation.lock("landscape");
      }
    } catch {
      // iOS Safari or browsers that restrict orientation.lock: user rotates manually
    }
  };

  if (!showRotatePrompt || dismissed) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040711]/98 px-6 text-center text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Rotate Device to Landscape"
    >
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-cyan-400/60 bg-cyan-500/15 shadow-[0_0_40px_rgba(56,232,255,0.28)]">
        <RotateCw
          className="h-12 w-12 animate-spin text-[#38e8ff]"
          style={{ animationDuration: "3.2s" }}
          aria-hidden="true"
        />
      </div>

      <h2 className="font-display text-2xl font-black tracking-wide text-white au-text-outline">
        ROTATE YOUR PHONE
      </h2>
      <p className="mt-2.5 max-w-xs font-mono text-xs leading-relaxed text-slate-300">
        Turn your phone sideways to <span className="font-bold text-[#38e8ff]">Landscape Mode</span> to play The Skeld just like Among Us on mobile.
      </p>

      <button
        type="button"
        onClick={handleFullscreenLandscape}
        className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-[3px] border-[#0b0e14] bg-[#38e8ff] px-6 py-2.5 font-display text-sm font-black tracking-wide text-[#06131f] shadow-[0_4px_0_#0b5e73] transition hover:bg-[#62efff] active:translate-y-0.5"
      >
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
        FULLSCREEN LANDSCAPE
      </button>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="mt-5 font-mono text-[11px] text-slate-400 underline underline-offset-4 hover:text-slate-200"
      >
        Continue anyway
      </button>
    </div>
  );
}
