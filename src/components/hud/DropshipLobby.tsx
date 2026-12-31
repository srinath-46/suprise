"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import { VirtualJoystick } from "@/components/game2d/VirtualJoystick";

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
  targetX: number;
  targetY: number;
  waitTimer: number;
  facing: 1 | -1;
  walkPhase: number;
  moving: boolean;
}

const LOBBY_SECONDS = 10;

// Larger Dropship cabin bounds in 1280x720 virtual space (fills ~78% of viewport like real Among Us)
const CABIN = {
  left: 225,
  right: 935,
  top: 235,
  bottom: 615,
};

// Cargo crates & Wardrobe terminal collision boxes
const OBSTACLES = [
  { x: 265, y: 315, w: 108, h: 86, type: "crate_laptop" as const },
  { x: 755, y: 455, w: 116, h: 92, type: "crate" as const },
  { x: 295, y: 500, w: 106, h: 86, type: "crate" as const },
  { x: 645, y: 270, w: 66, h: 58, type: "wardrobe" as const },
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
  let cx = Math.max(CABIN.left + 24, Math.min(CABIN.right - 24, x));
  let cy = Math.max(CABIN.top + 18, Math.min(CABIN.bottom - 20, y));

  for (const c of OBSTACLES) {
    const pad = 20;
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

function drawCrewmate(ctx: CanvasRenderingContext2D, w: LobbyWalker) {
  const shadowColor = darkenHex(w.color, 0.32);
  const bob = w.moving
    ? Math.abs(Math.sin(w.walkPhase)) * 4
    : Math.sin(w.walkPhase * 0.5) * 0.8;
  const legSwing = w.moving ? Math.sin(w.walkPhase) * 5.5 : 0;

  ctx.save();
  ctx.translate(w.x, w.y);

  // Soft ground contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
  ctx.beginPath();
  ctx.ellipse(0, 23, 20, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -bob);
  ctx.scale(w.facing, 1);

  // Backpack
  ctx.fillStyle = shadowColor;
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(-24, -12, 12, 26, 5.5);
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-13 + legSwing, 9, 10.5, 14, 4.5);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(2.5 - legSwing, 9, 10.5, 14, 4.5);
  ctx.fill();
  ctx.stroke();

  // Main Bean Body
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-15.5, -26, 31, 40, 15);
  ctx.fill();
  ctx.stroke();

  // Upper cel-shaded suit highlight
  ctx.fillStyle = w.color;
  ctx.beginPath();
  ctx.ellipse(0, -8.5, 13.4, 15.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Visor
  ctx.fillStyle = "#84daf8";
  ctx.beginPath();
  ctx.roundRect(-1, -18, 20, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Visor specular
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.beginPath();
  ctx.ellipse(10.5, -14.5, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Nameplate above head
  ctx.font = "900 13px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#0b0e14";
  ctx.strokeText(w.name, 0, -37);
  ctx.fillStyle = w.isPlayer ? "#67f5ff" : "#ffffff";
  ctx.fillText(w.name, 0, -37);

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
  const joyRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const walkersRef = useRef<LobbyWalker[] | null>(null);

  // Initialize walkers ONCE so re-renders never snap the player back to spawn
  if (!walkersRef.current) {
    walkersRef.current = [
      {
        name: playerName,
        color: playerColor,
        isPlayer: true,
        x: 560,
        y: 375,
        targetX: 560,
        targetY: 375,
        waitTimer: 0,
        facing: 1,
        walkPhase: 0,
        moving: false,
      },
      ...bots.slice(0, 14).map((b, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const pos = clampToCabin(
          580 + Math.cos(angle) * 205,
          425 + Math.sin(angle) * 125
        );
        return {
          name: b.name,
          color: b.color,
          isPlayer: false,
          x: pos.x,
          y: pos.y,
          targetX: pos.x,
          targetY: pos.y,
          waitTimer: 0.25 + (i % 5) * 0.3,
          facing: (i % 2 === 0 ? 1 : -1) as 1 | -1,
          walkPhase: i * 0.8,
          moving: false,
        };
      }),
    ];
  }

  // Keep player's live suitColor / name synced without resetting x/y
  useEffect(() => {
    const player = walkersRef.current?.find((w) => w.isPlayer);
    if (player) {
      player.color = playerColor;
      player.name = playerName;
    }
  }, [playerColor, playerName]);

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
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
      }
      keysRef.current[k] = true;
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

    const stars = Array.from({ length: 105 }, (_, i) => ({
      x: (i * 197) % 1280,
      y: (i * 113) % 720,
      r: i % 4 === 0 ? 2.1 : 1.15,
      speed: 28 + (i % 6) * 15,
      alpha: 0.4 + (i % 5) * 0.14,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      for (const s of stars) {
        s.x -= s.speed * dt;
        if (s.x < 0) s.x = 1280;
      }

      const walkers = walkersRef.current ?? [];
      const keys = keysRef.current;

      for (const w of walkers) {
        if (w.isPlayer) {
          let dx = joyRef.current.x;
          let dy = joyRef.current.y;
          if (keys["w"] || keys["arrowup"]) dy -= 1;
          if (keys["s"] || keys["arrowdown"]) dy += 1;
          if (keys["a"] || keys["arrowleft"]) dx -= 1;
          if (keys["d"] || keys["arrowright"]) dx += 1;
          if (Math.hypot(dx, dy) > 0.1) {
            const len = Math.hypot(dx, dy);
            const speed = 215;
            const next = clampToCabin(
              w.x + (dx / len) * speed * dt,
              w.y + (dy / len) * speed * dt
            );
            w.x = next.x;
            w.y = next.y;
            if (dx !== 0) w.facing = dx > 0 ? 1 : -1;
            w.moving = true;
            w.walkPhase += dt * 14;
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
              const rx = CABIN.left + 40 + Math.random() * (CABIN.right - CABIN.left - 80);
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
              w.waitTimer = 0.7 + Math.random() * 1.5;
              w.moving = false;
            } else {
              const speed = 110;
              const next = clampToCabin(
                w.x + (dx / dist) * speed * dt,
                w.y + (dy / dist) * speed * dt
              );
              w.x = next.x;
              w.y = next.y;
              if (Math.abs(dx) > 1) w.facing = dx > 0 ? 1 : -1;
              w.moving = true;
              w.walkPhase += dt * 11;
            }
          }
        }
      }

      ctx.clearRect(0, 0, 1280, 720);

      // 1. Deep Space & Parallax Moving Stars
      ctx.fillStyle = "#03060f";
      ctx.fillRect(0, 0, 1280, 720);
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Dropship Right Exterior Wing & Thruster Hull
      ctx.fillStyle = "#1f2930";
      ctx.strokeStyle = "#090d14";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(955, 290);
      ctx.lineTo(1180, 415);
      ctx.lineTo(1180, 625);
      ctx.lineTo(955, 595);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Thruster fin with subtle blue engine glow
      ctx.fillStyle = "#2d3d49";
      ctx.beginPath();
      ctx.moveTo(960, 210);
      ctx.lineTo(1055, 265);
      ctx.lineTo(990, 295);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3. Outer Dropship Armor Hull
      const hullGrad = ctx.createLinearGradient(0, 30, 0, 680);
      hullGrad.addColorStop(0, "#4c5b63");
      hullGrad.addColorStop(1, "#2a343b");
      ctx.fillStyle = hullGrad;
      ctx.beginPath();
      ctx.moveTo(220, 36);
      ctx.lineTo(940, 36);
      ctx.lineTo(1020, 165);
      ctx.lineTo(1020, 585);
      ctx.lineTo(940, 680);
      ctx.lineTo(220, 680);
      ctx.lineTo(150, 585);
      ctx.lineTo(150, 165);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4. Inner Cabin Floor with Brushed Metal + Olive-Gold Grid
      const floorGrad = ctx.createLinearGradient(0, 180, 0, 635);
      floorGrad.addColorStop(0, "#515f66");
      floorGrad.addColorStop(0.5, "#606e75");
      floorGrad.addColorStop(1, "#445056");
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.moveTo(240, 180);
      ctx.lineTo(920, 180);
      ctx.lineTo(965, 245);
      ctx.lineTo(965, 565);
      ctx.lineTo(920, 630);
      ctx.lineTo(240, 630);
      ctx.lineTo(195, 565);
      ctx.lineTo(195, 245);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.clip();

      // Floor grid lines
      ctx.strokeStyle = "rgba(186, 178, 82, 0.36)";
      ctx.lineWidth = 2.5;
      for (let gx = 240; gx <= 940; gx += 82) {
        ctx.beginPath();
        ctx.moveTo(gx, 225);
        ctx.lineTo(gx, 635);
        ctx.stroke();
      }
      for (let gy = 265; gy <= 620; gy += 66) {
        ctx.beginPath();
        ctx.moveTo(195, gy);
        ctx.lineTo(965, gy);
        ctx.stroke();
      }

      // 5. Back Cabin Wall + Ribbed Metal Panels + Rivets
      const wallGrad = ctx.createLinearGradient(0, 72, 0, 232);
      wallGrad.addColorStop(0, "#63727a");
      wallGrad.addColorStop(1, "#3d494f");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(195, 72, 770, 160);
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 4.5;
      ctx.strokeRect(195, 72, 770, 160);

      for (let px = 240; px < 940; px += 52) {
        ctx.strokeStyle = "rgba(11,14,20,0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px, 76);
        ctx.lineTo(px, 230);
        ctx.stroke();
      }

      // Recessed Double Blast Door (top center)
      ctx.fillStyle = "#313c42";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(505, 96, 150, 134, [22, 22, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(580, 96);
      ctx.lineTo(580, 230);
      ctx.stroke();

      // Door window slits
      ctx.fillStyle = "#162029";
      ctx.fillRect(528, 122, 34, 48);
      ctx.fillRect(598, 122, 34, 48);

      // 2.5D Blue Passenger Seats along back wall
      const seatXs = [235, 290, 345, 400, 455, 675, 730, 785, 840, 895];
      for (const sx of seatXs) {
        ctx.fillStyle = "rgba(0,0,0,0.34)";
        ctx.fillRect(sx + 2, 222, 40, 14);

        ctx.fillStyle = "#3a78a3";
        ctx.strokeStyle = "#0b0e14";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(sx, 168, 40, 50, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#5297c7";
        ctx.beginPath();
        ctx.roundRect(sx - 2, 204, 44, 18, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 6. 2.5D Cargo Crates, Laptop & Customize Terminal
      for (const c of OBSTACLES) {
        if (c.type === "wardrobe") {
          // Center-right Wardrobe / Customize Pedestal
          ctx.fillStyle = "rgba(0,0,0,0.38)";
          ctx.beginPath();
          ctx.ellipse(c.x + c.w / 2, c.y + c.h + 2, 34, 11, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#64748b";
          ctx.strokeStyle = "#0b0e14";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(c.x, c.y + 10, c.w, c.h - 10, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.beginPath();
          ctx.roundRect(c.x + 6, c.y, c.w - 12, c.h - 22, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(c.x + 14, c.y + 8, c.w - 28, 16);
          continue;
        }

        // Drop shadow
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.roundRect(c.x + 8, c.y + 12, c.w, c.h, 9);
        ctx.fill();

        // Crate side
        ctx.fillStyle = "#355143";
        ctx.strokeStyle = "#0b0e14";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.roundRect(c.x, c.y + 20, c.w, c.h - 20, 8);
        ctx.fill();
        ctx.stroke();

        // Crate top lid
        ctx.fillStyle = "#4d7461";
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, c.h - 24, 8);
        ctx.fill();
        ctx.stroke();

        // Inner bevel + corner rivets
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 2;
        ctx.strokeRect(c.x + 10, c.y + 8, c.w - 20, c.h - 40);

        if (c.type === "crate_laptop") {
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#0b0e14";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(c.x + 24, c.y - 16, 56, 36, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(c.x + 30, c.y - 10, 44, 24);
        }
      }

      // 7. Y-Sorted Moving Characters
      const sorted = [...walkers].sort((a, b) => a.y - b.y);
      for (const w of sorted) {
        drawCrewmate(ctx, w);
      }

      // 8. Overhead Cabin Lighting & Soft Edge Vignette
      const lightGrad = ctx.createRadialGradient(580, 390, 80, 580, 410, 470);
      lightGrad.addColorStop(0, "rgba(255, 250, 225, 0.08)");
      lightGrad.addColorStop(0.68, "rgba(15, 23, 42, 0.05)");
      lightGrad.addColorStop(1, "rgba(3, 6, 15, 0.45)");
      ctx.fillStyle = lightGrad;
      ctx.fillRect(140, 30, 900, 660);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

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
        <p className="mt-1 text-cyan-300 font-bold">Move: WASD / Arrow Keys</p>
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

      {/* Touch Joystick for Mobile Dropship Movement */}
      <div className="md:hidden">
        <VirtualJoystick
          onChange={(vec) => {
            joyRef.current = vec;
          }}
        />
      </div>
    </div>
  );
}
