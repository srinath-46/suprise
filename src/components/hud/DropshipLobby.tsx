"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

export interface LobbyBot {
  name: string;
  color: string;
}

interface DropshipLobbyProps {
  playerName: string;
  playerColor: string;
  impostorCount: number;
  bots: LobbyBot[];
  onComplete: () => void;
}

interface LobbyWalker {
  name: string;
  color: string;
  isPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  facing: 1 | -1;
  walkPhase: number;
  moving: boolean;
}

const LOBBY_SECONDS = 8;

// Cabin walkable bounds in virtual 1280x720 coordinates
const CABIN = {
  left: 330,
  right: 870,
  top: 255,
  bottom: 535,
};

// Crate obstacle boxes for collision
const CRATES = [
  { x: 365, y: 315, w: 86, h: 74, hasLaptop: true },
  { x: 735, y: 415, w: 94, h: 80, hasLaptop: false },
  { x: 390, y: 465, w: 88, h: 72, hasLaptop: false },
];

function darkenHex(hex: string, amount = 0.32): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#1f2937";
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function clampToCabin(x: number, y: number): { x: number; y: number } {
  let cx = Math.max(CABIN.left + 20, Math.min(CABIN.right - 20, x));
  let cy = Math.max(CABIN.top + 16, Math.min(CABIN.bottom - 16, y));

  // Push outside crates
  for (const c of CRATES) {
    const pad = 18;
    if (
      cx > c.x - pad &&
      cx < c.x + c.w + pad &&
      cy > c.y - pad &&
      cy < c.y + c.h + pad
    ) {
      const dl = Math.abs(cx - (c.x - pad));
      const dr = Math.abs(c.x + c.w + pad - cx);
      const dt = Math.abs(cy - (c.y - pad));
      const db = Math.abs(c.y + c.h + pad - cy);
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) cx = c.x - pad;
      else if (m === dr) cx = c.x + c.w + pad;
      else if (m === dt) cy = c.y - pad;
      else cy = c.y + c.h + pad;
    }
  }
  return { x: cx, y: cy };
}

function drawCrewmate(
  ctx: CanvasRenderingContext2D,
  w: LobbyWalker
) {
  const shadowColor = darkenHex(w.color, 0.32);
  const bob = w.moving ? Math.abs(Math.sin(w.walkPhase)) * 3.5 : Math.sin(w.walkPhase * 0.5) * 0.8;
  const legSwing = w.moving ? Math.sin(w.walkPhase) * 4.5 : 0;

  ctx.save();
  ctx.translate(w.x, w.y);

  // Soft ground contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  ctx.beginPath();
  ctx.ellipse(0, 20, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -bob);
  ctx.scale(w.facing, 1);

  // Backpack
  ctx.fillStyle = shadowColor;
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-20, -10, 10, 22, 4.5);
  ctx.fill();
  ctx.stroke();

  // Legs (animated)
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-11 + legSwing, 8, 9, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(2 - legSwing, 8, 9, 12, 4);
  ctx.fill();
  ctx.stroke();

  // Main Bean Body
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-13, -22, 26, 34, 13);
  ctx.fill();
  ctx.stroke();

  // Upper cel-shaded suit highlight
  ctx.fillStyle = w.color;
  ctx.beginPath();
  ctx.ellipse(0, -7, 11.2, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Visor
  ctx.fillStyle = "#84daf8";
  ctx.beginPath();
  ctx.roundRect(-1, -15, 17, 10, 5);
  ctx.fill();
  ctx.stroke();

  // Visor specular
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.ellipse(9, -12, 4.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Nameplate above head
  ctx.font = "900 12px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#0b0e14";
  ctx.strokeText(w.name, 0, -32);
  ctx.fillStyle = w.isPlayer ? "#67f5ff" : "#ffffff";
  ctx.fillText(w.name, 0, -32);

  ctx.restore();
}

export function DropshipLobby({
  playerName,
  playerColor,
  impostorCount,
  bots,
  onComplete,
}: DropshipLobbyProps) {
  const [secondsLeft, setSecondsLeft] = useState(LOBBY_SECONDS);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (secondsLeft <= 0) {
      sfx.playKeyBeep(880, 0.08);
      onComplete();
      return;
    }
    const timer = setTimeout(() => {
      if (secondsLeft <= 4) {
        sfx.playKeyBeep(620, 0.04);
      }
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Initialize stars
    const stars = Array.from({ length: 85 }, (_, i) => ({
      x: (i * 197) % 1280,
      y: (i * 113) % 720,
      r: (i % 3 === 0 ? 2 : 1.2),
      speed: 24 + (i % 5) * 14,
      alpha: 0.45 + (i % 4) * 0.14,
    }));

    // Initialize player + 14 bots
    const walkers: LobbyWalker[] = [
      {
        name: playerName,
        color: playerColor,
        isPlayer: true,
        x: 615,
        y: 350,
        vx: 0,
        vy: 0,
        targetX: 615,
        targetY: 350,
        waitTimer: 0,
        facing: 1,
        walkPhase: 0,
        moving: false,
      },
      ...bots.slice(0, 14).map((b, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const pos = clampToCabin(
          600 + Math.cos(angle) * 165,
          395 + Math.sin(angle) * 100
        );
        return {
          name: b.name,
          color: b.color,
          isPlayer: false,
          x: pos.x,
          y: pos.y,
          vx: 0,
          vy: 0,
          targetX: pos.x,
          targetY: pos.y,
          waitTimer: 0.3 + (i % 5) * 0.35,
          facing: (i % 2 === 0 ? 1 : -1) as 1 | -1,
          walkPhase: i * 0.8,
          moving: false,
        };
      }),
    ];

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Update stars (ship flying through space!)
      for (const s of stars) {
        s.x -= s.speed * dt;
        if (s.x < 0) s.x = 1280;
      }

      // Update player & bots
      const keys = keysRef.current;
      for (const w of walkers) {
        if (w.isPlayer) {
          let dx = 0;
          let dy = 0;
          if (keys["w"] || keys["arrowup"]) dy -= 1;
          if (keys["s"] || keys["arrowdown"]) dy += 1;
          if (keys["a"] || keys["arrowleft"]) dx -= 1;
          if (keys["d"] || keys["arrowright"]) dx += 1;
          if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            const speed = 175;
            const next = clampToCabin(
              w.x + (dx / len) * speed * dt,
              w.y + (dy / len) * speed * dt
            );
            w.x = next.x;
            w.y = next.y;
            if (dx !== 0) w.facing = dx > 0 ? 1 : -1;
            w.moving = true;
            w.walkPhase += dt * 13;
          } else {
            w.moving = false;
            w.walkPhase += dt * 3;
          }
        } else {
          if (w.waitTimer > 0) {
            w.waitTimer -= dt;
            w.moving = false;
            w.walkPhase += dt * 2.5;
            if (w.waitTimer <= 0) {
              const rx = CABIN.left + 35 + Math.random() * (CABIN.right - CABIN.left - 70);
              const ry = CABIN.top + 30 + Math.random() * (CABIN.bottom - CABIN.top - 60);
              const clamped = clampToCabin(rx, ry);
              w.targetX = clamped.x;
              w.targetY = clamped.y;
            }
          } else {
            const dx = w.targetX - w.x;
            const dy = w.targetY - w.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 6) {
              w.waitTimer = 0.8 + Math.random() * 1.6;
              w.moving = false;
            } else {
              const speed = 95;
              const next = clampToCabin(
                w.x + (dx / dist) * speed * dt,
                w.y + (dy / dist) * speed * dt
              );
              w.x = next.x;
              w.y = next.y;
              if (Math.abs(dx) > 1) w.facing = dx > 0 ? 1 : -1;
              w.moving = true;
              w.walkPhase += dt * 10;
            }
          }
        }
      }

      // Draw frame
      ctx.clearRect(0, 0, 1280, 720);

      // 1. Deep Space Backdrop + Moving Stars
      ctx.fillStyle = "#03060f";
      ctx.fillRect(0, 0, 1280, 720);
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Dropship Exterior Wing & Hull (right side detail like real game)
      ctx.fillStyle = "#222b32";
      ctx.strokeStyle = "#090d14";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(890, 290);
      ctx.lineTo(1065, 395);
      ctx.lineTo(1065, 580);
      ctx.lineTo(890, 560);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Thruster fin
      ctx.fillStyle = "#31424e";
      ctx.beginPath();
      ctx.moveTo(895, 225);
      ctx.lineTo(960, 265);
      ctx.lineTo(915, 290);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3. Outer Dropship Hull Frame
      const hullGrad = ctx.createLinearGradient(0, 65, 0, 630);
      hullGrad.addColorStop(0, "#46545c");
      hullGrad.addColorStop(1, "#2c363c");
      ctx.fillStyle = hullGrad;
      ctx.beginPath();
      ctx.moveTo(315, 72);
      ctx.lineTo(875, 72);
      ctx.lineTo(940, 180);
      ctx.lineTo(940, 540);
      ctx.lineTo(875, 625);
      ctx.lineTo(315, 625);
      ctx.lineTo(255, 540);
      ctx.lineTo(255, 180);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4. Inner Cabin Floor with Metallic Gradient & Olive-Gold Grid
      const floorGrad = ctx.createLinearGradient(0, 190, 0, 575);
      floorGrad.addColorStop(0, "#515f66");
      floorGrad.addColorStop(0.5, "#5c6a70");
      floorGrad.addColorStop(1, "#455157");
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.moveTo(335, 200);
      ctx.lineTo(855, 200);
      ctx.lineTo(895, 255);
      ctx.lineTo(895, 520);
      ctx.lineTo(855, 565);
      ctx.lineTo(335, 565);
      ctx.lineTo(295, 520);
      ctx.lineTo(295, 255);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Floor grid lines
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "rgba(180, 175, 85, 0.35)";
      ctx.lineWidth = 2;
      for (let gx = 320; gx <= 880; gx += 68) {
        ctx.beginPath();
        ctx.moveTo(gx, 240);
        ctx.lineTo(gx, 565);
        ctx.stroke();
      }
      for (let gy = 275; gy <= 560; gy += 56) {
        ctx.beginPath();
        ctx.moveTo(295, gy);
        ctx.lineTo(895, gy);
        ctx.stroke();
      }

      // 5. Back Cabin Wall (2.5D perspective panels)
      const wallGrad = ctx.createLinearGradient(0, 105, 0, 250);
      wallGrad.addColorStop(0, "#5d6a70");
      wallGrad.addColorStop(1, "#3f4a50");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(300, 105, 595, 145);
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 4;
      ctx.strokeRect(300, 105, 595, 145);

      // Vertical ribbed wall panels
      ctx.strokeStyle = "rgba(11,14,20,0.45)";
      ctx.lineWidth = 2.5;
      for (let px = 345; px < 880; px += 46) {
        ctx.beginPath();
        ctx.moveTo(px, 112);
        ctx.lineTo(px, 248);
        ctx.stroke();
      }

      // Center Blast Door
      ctx.fillStyle = "#343f45";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(535, 130, 120, 116, [18, 18, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(595, 130);
      ctx.lineTo(595, 246);
      ctx.stroke();

      // 2.5D Blue Passenger Seats along back wall
      const seatXs = [332, 378, 424, 470, 682, 728, 774, 820];
      for (const sx of seatXs) {
        // Seat shadow
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.fillRect(sx + 2, 238, 34, 12);
        // Backrest
        ctx.fillStyle = "#3f7ca6";
        ctx.strokeStyle = "#0b0e14";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(sx, 192, 34, 42, 7);
        ctx.fill();
        ctx.stroke();
        // Cushion
        ctx.fillStyle = "#5294c2";
        ctx.beginPath();
        ctx.roundRect(sx - 1, 224, 36, 16, 5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 6. 2.5D Green Storage Crates & Laptops
      for (const c of CRATES) {
        // Drop shadow
        ctx.fillStyle = "rgba(0,0,0,0.36)";
        ctx.beginPath();
        ctx.roundRect(c.x + 6, c.y + 10, c.w, c.h, 8);
        ctx.fill();

        // Crate side (darker 2.5D depth)
        ctx.fillStyle = "#355143";
        ctx.strokeStyle = "#0b0e14";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(c.x, c.y + 16, c.w, c.h - 16, 7);
        ctx.fill();
        ctx.stroke();

        // Crate top lid
        ctx.fillStyle = "#4d7461";
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, c.h - 22, 7);
        ctx.fill();
        ctx.stroke();

        // Inner lid bevel
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 2;
        ctx.strokeRect(c.x + 8, c.y + 7, c.w - 16, c.h - 36);

        if (c.hasLaptop) {
          // Customization Laptop
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#0b0e14";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(c.x + 18, c.y - 14, 46, 30, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(c.x + 23, c.y - 9, 36, 20);
        }
      }

      // 7. Y-sorted Characters (so front crewmates overlap back ones naturally)
      const sorted = [...walkers].sort((a, b) => a.y - b.y);
      for (const w of sorted) {
        drawCrewmate(ctx, w);
      }

      // 8. Atmospheric Cabin Lighting Overlay (warm overhead pool + edge vignette)
      const lightGrad = ctx.createRadialGradient(595, 365, 60, 595, 385, 380);
      lightGrad.addColorStop(0, "rgba(255, 248, 220, 0.08)");
      lightGrad.addColorStop(0.65, "rgba(15, 23, 42, 0.06)");
      lightGrad.addColorStop(1, "rgba(3, 6, 15, 0.42)");
      ctx.fillStyle = lightGrad;
      ctx.fillRect(250, 70, 700, 560);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playerName, playerColor, bots]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#03060f] text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Dropship Lobby"
    >
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="h-full w-full object-contain"
      />

      {/* Top-Left Game Settings Overlay */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-xl bg-black/50 px-3 py-2 font-mono text-[10px] leading-relaxed text-slate-100 backdrop-blur-xs sm:left-6 sm:top-5 sm:text-xs">
        <p className="font-black text-white">Recommended Settings</p>
        <p>Map: The Skeld</p>
        <p># Impostors: {impostorCount}</p>
        <p>Confirm Ejects: On</p>
        <p>Kill Cooldown: 8s</p>
        <p>Player Speed: 1x</p>
        <p>Crewmate Vision: 1x</p>
        <p>Scientist / Engineer / Tracker: Active</p>
        <p className="mt-1 text-cyan-300">Move: WASD / Arrows</p>
      </div>

      {/* Top-Right Starting Countdown Pill */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-6 sm:top-5">
        <div className="rounded-xl border-[3px] border-[#0b0e14] bg-[#0f172a]/90 px-3.5 py-2 font-display text-xs font-black tracking-wide text-cyan-300 shadow-lg sm:text-sm">
          Starting in {secondsLeft}s
        </div>
        <button
          type="button"
          onClick={() => {
            sfx.playKeyBeep(880, 0.08);
            onComplete();
          }}
          className="rounded-xl border-[3px] border-[#0b0e14] bg-[#22c55e] px-3 py-2 font-display text-xs font-black text-[#052e16] shadow-[0_3px_0_#15803d] transition hover:bg-[#4ade80] active:translate-y-0.5 sm:text-sm"
        >
          START
        </button>
      </div>

      {/* Bottom-Center PRIVATE + Code + 15/15 */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 sm:bottom-6 sm:gap-6">
        <span className="rounded-xl border-[3px] border-[#0b0e14] bg-red-600 px-3.5 py-1 font-display text-xs font-black tracking-widest text-white shadow-md sm:text-sm">
          PRIVATE
        </span>
        <div className="text-center font-display text-xs font-black text-white au-text-outline-sm sm:text-sm">
          <div className="text-[10px] text-slate-300">Code</div>
          <div>NY2027</div>
        </div>
        <div className="font-display text-sm font-black text-[#4ade80] au-text-outline-sm sm:text-base">
          {Math.min(15, bots.length + 1)}/15
        </div>
      </div>
    </div>
  );
}
