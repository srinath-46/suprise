"use client";

import { useEffect } from "react";

interface KillCutsceneProps {
  killerColor: string;
  victimColor: string;
  victimName: string;
  reducedMotion?: boolean;
  onComplete: () => void;
}

function darkenHex(hex: string, amount = 0.28): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#1f2937";
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function KillCutscene({
  killerColor,
  victimColor,
  victimName,
  reducedMotion = false,
  onComplete,
}: KillCutsceneProps) {
  const killerShadow = darkenHex(killerColor, 0.3);
  const victimShadow = darkenHex(victimColor, 0.3);

  useEffect(() => {
    const duration = reducedMotion ? 550 : 1380;
    const timer = setTimeout(onComplete, duration);
    return () => clearTimeout(timer);
  }, [onComplete, reducedMotion]);

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
      aria-label={`Eliminated ${victimName}`}
      style={{
        animation: reducedMotion ? undefined : "killScreenShake 1.38s ease-out forwards",
      }}
    >
      <style>{`
        @keyframes killScreenShake {
          0% { transform: translate(0, 0); opacity: 0; }
          6% { transform: translate(0, 0); opacity: 1; }
          18% { transform: translate(-8px, 4px); }
          22% { transform: translate(10px, -5px); }
          27% { transform: translate(-6px, 3px); }
          32% { transform: translate(4px, -2px); }
          38% { transform: translate(0, 0); opacity: 1; }
          85% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes slashSweep {
          0% { transform: scaleX(0.05) scaleY(0.7); opacity: 0; }
          12% { transform: scaleX(1.04) scaleY(1.04); opacity: 1; }
          20% { transform: scaleX(1) scaleY(1); opacity: 1; }
          86% { transform: scaleX(1) scaleY(1); opacity: 1; }
          100% { transform: scaleX(1.06) scaleY(0.85); opacity: 0; }
        }
        @keyframes killerRecoil {
          0% { transform: translateX(-28px) scale(0.92); opacity: 0; }
          12% { transform: translateX(0) scale(1); opacity: 1; }
          18% { transform: translateX(0) rotate(0deg); }
          23% { transform: translateX(-10px) rotate(-5deg); }
          34% { transform: translateX(0) rotate(0deg); opacity: 1; }
          88% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes gunRecoil {
          0%, 16% { transform: translate(0, 0) rotate(0deg); }
          22% { transform: translate(-14px, -8px) rotate(-18deg); }
          34% { transform: translate(0, 0) rotate(0deg); }
        }
        @keyframes muzzleFlash {
          0%, 16% { opacity: 0; transform: scale(0.2); }
          20% { opacity: 1; transform: scale(1.25); }
          28% { opacity: 0; transform: scale(1.6); }
          100% { opacity: 0; }
        }
        @keyframes victimKnockback {
          0% { transform: translate(0, 0) scale(1, 1) rotate(0deg); opacity: 0; }
          10% { transform: translate(0, 0) scale(1, 1) rotate(0deg); opacity: 1; }
          19% { transform: translate(0, 0) scale(1, 1) rotate(0deg); }
          26% { transform: translate(55px, 16px) scale(1.38, 0.52) rotate(16deg); opacity: 1; }
          48% { transform: translate(115px, 24px) scale(1.48, 0.44) rotate(20deg); opacity: 0.96; }
          86% { transform: translate(135px, 26px) scale(1.48, 0.44) rotate(20deg); opacity: 0.9; }
          100% { transform: translate(160px, 28px) scale(1.5, 0.4) rotate(22deg); opacity: 0; }
        }
        @keyframes debrisFly {
          0%, 19% { opacity: 0; transform: translate(0, 0) scale(0.4); }
          25% { opacity: 1; transform: translate(30px, -10px) scale(1); }
          70% { opacity: 0.9; transform: translate(130px, -24px) scale(0.95); }
          100% { opacity: 0; transform: translate(175px, -18px) scale(0.6); }
        }
      `}</style>

      {/* Subtle dark backdrop vignette so background map stays visible */}
      <div className="absolute inset-0 bg-black/25" />

      {/* Iconic Jagged Red & Pale-Pink Horizontal Slash Banner */}
      <svg
        viewBox="0 0 1600 540"
        preserveAspectRatio="none"
        className="relative w-full h-[54vh] min-h-[300px] max-h-[540px] origin-left"
        style={{
          animation: reducedMotion ? undefined : "slashSweep 1.38s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        }}
      >
        {/* Outer jagged crimson red slash */}
        <path
          d="M -20 135 L 110 155 L 70 72 L 265 130 L 210 52 L 420 120 L 535 55 L 650 118 L 810 42 L 920 112 L 1090 36 L 1185 110 L 1380 28 L 1465 115 L 1620 55 L 1620 485 L 1435 415 L 1310 495 L 1140 412 L 985 498 L 820 415 L 690 488 L 540 410 L 385 485 L 250 405 L 105 492 L 140 398 L -20 435 Z"
          fill="#d71e22"
          stroke="#7f090c"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Mid bright red jagged flame layer */}
        <path
          d="M -20 175 L 180 180 L 150 125 L 350 170 L 490 128 L 680 165 L 870 115 L 1050 162 L 1280 110 L 1420 168 L 1620 125 L 1620 425 L 1400 378 L 1240 430 L 1020 376 L 830 428 L 620 372 L 430 424 L 240 372 L 110 420 L -20 385 Z"
          fill="#ef2b2d"
        />
        {/* Inner pale-pink / white speed-streak core */}
        <path
          d="M -20 205 L 220 212 L 480 198 L 780 210 L 1120 190 L 1620 182 L 1620 362 L 1150 352 L 820 338 L 480 352 L 210 340 L -20 348 Z"
          fill="#ffe4e4"
        />
        {/* Crisp white horizontal motion lines */}
        <rect x="0" y="232" width="1600" height="8" fill="#ffffff" opacity="0.9" />
        <rect x="120" y="268" width="1480" height="12" fill="#ffffff" opacity="0.85" />
        <rect x="40" y="308" width="1560" height="6" fill="#ffffff" opacity="0.75" />
      </svg>

      {/* Characters & Gun Layer */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full max-w-4xl h-72 flex items-center justify-between px-10 sm:px-20">
          {/* LEFT: Impostor with Floating Pistol Hand */}
          <div
            className="relative flex items-center"
            style={{
              animation: reducedMotion ? undefined : "killerRecoil 1.38s ease-out forwards",
            }}
          >
            <svg viewBox="0 0 210 180" className="w-40 h-36 sm:w-52 sm:h-44 overflow-visible drop-shadow-[0_6px_0_rgba(0,0,0,0.35)]">
              {/* Backpack */}
              <rect
                x="18"
                y="56"
                width="28"
                height="62"
                rx="13"
                fill={killerShadow}
                stroke="#111827"
                strokeWidth="7"
              />
              {/* Main Bean Body */}
              <path
                d="M 42 54 C 42 20, 114 20, 114 54 L 114 142 C 114 152, 92 152, 90 142 L 88 124 L 68 124 L 66 142 C 64 152, 42 152, 42 142 Z"
                fill={killerShadow}
                stroke="#111827"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              {/* Upper Suit Highlight */}
              <path
                d="M 46 54 C 46 25, 110 25, 110 54 L 110 112 C 92 122, 60 120, 46 106 Z"
                fill={killerColor}
              />
              {/* Visor */}
              <rect
                x="68"
                y="45"
                width="54"
                height="30"
                rx="15"
                fill="#7fd4f5"
                stroke="#111827"
                strokeWidth="6.5"
              />
              <path
                d="M 80 52 L 108 52"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Floating Hand + Metallic Pistol */}
              <g
                style={{
                  transformOrigin: "145px 86px",
                  animation: reducedMotion ? undefined : "gunRecoil 1.38s ease-out forwards",
                }}
              >
                {/* Pistol */}
                <path
                  d="M 142 74 L 194 74 L 194 89 L 166 89 L 160 110 L 143 110 L 148 89 L 142 89 Z"
                  fill="#64748b"
                  stroke="#111827"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                <rect x="148" y="77" width="41" height="6" fill="#94a3b8" />
                {/* Floating Bean Hand */}
                <ellipse
                  cx="143"
                  cy="88"
                  rx="13"
                  ry="11"
                  fill={killerColor}
                  stroke="#111827"
                  strokeWidth="6"
                />
              </g>

              {/* Muzzle Flash */}
              <g
                style={{
                  transformOrigin: "202px 81px",
                  animation: reducedMotion ? undefined : "muzzleFlash 1.38s ease-out forwards",
                }}
              >
                <polygon
                  points="196,81 212,64 208,77 232,81 208,85 212,98"
                  fill="#fef08a"
                  stroke="#f97316"
                  strokeWidth="3"
                />
              </g>
            </svg>
          </div>

          {/* RIGHT: Victim Knocked Back + Impact Debris */}
          <div className="relative flex items-center mr-6 sm:mr-14">
            <svg
              viewBox="0 0 220 180"
              className="w-40 h-36 sm:w-52 sm:h-44 overflow-visible"
              style={{
                transformOrigin: "90px 100px",
                animation: reducedMotion ? undefined : "victimKnockback 1.38s cubic-bezier(0.22, 1, 0.36, 1) forwards",
              }}
            >
              {/* Speed streak under victim */}
              <ellipse cx="95" cy="130" rx="70" ry="12" fill="#ffe4e4" stroke="#111827" strokeWidth="4" opacity="0.85" />
              {/* Victim Backpack */}
              <rect
                x="30"
                y="62"
                width="26"
                height="56"
                rx="12"
                fill={victimShadow}
                stroke="#111827"
                strokeWidth="7"
              />
              {/* Victim Body */}
              <path
                d="M 52 56 C 52 24, 120 24, 120 56 L 120 136 C 120 146, 100 146, 98 136 L 96 120 L 76 120 L 74 136 C 72 146, 52 146, 52 136 Z"
                fill={victimShadow}
                stroke="#111827"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              <path
                d="M 56 56 C 56 29, 116 29, 116 56 L 116 108 C 98 118, 70 116, 56 104 Z"
                fill={victimColor}
              />
              {/* Victim Visor */}
              <rect
                x="76"
                y="46"
                width="52"
                height="28"
                rx="14"
                fill="#7fd4f5"
                stroke="#111827"
                strokeWidth="6.5"
              />
              <path
                d="M 88 53 L 112 53"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.85"
              />
            </svg>

            {/* Flying dark impact droplets */}
            <svg
              viewBox="0 0 120 100"
              className="w-24 h-20 -ml-10 overflow-visible"
              style={{
                animation: reducedMotion ? undefined : "debrisFly 1.38s ease-out forwards",
              }}
            >
              <circle cx="24" cy="48" r="7" fill={victimShadow} stroke="#111827" strokeWidth="4" />
              <circle cx="52" cy="34" r="5" fill="#111827" />
              <circle cx="66" cy="56" r="4.5" fill={victimColor} stroke="#111827" strokeWidth="3.5" />
              <circle cx="88" cy="42" r="4" fill="#111827" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
