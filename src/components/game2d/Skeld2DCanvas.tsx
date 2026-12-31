"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import { MISSION_CONFIG, TaskId } from "@/config/missionConfig";
import { BotPlayer, DeadBody } from "@/game/botEngine";
import { sfx } from "@/lib/sfx";
import {
  ROOMS,
  SPAWN_POINT,
  STATIONS,
  StationDef,
  VENTS,
  getCurrentRoomName,
  isWalkable,
} from "@/game/skeldMap";
import { buildWallSegments, computeVisibilityPolygon } from "@/game/visibility";
import {
  drawDoorwayThresholds,
  drawHallwayDetails,
  drawSkeldRoomProps,
} from "@/game/skeldProps";

interface Skeld2DCanvasProps {
  suitColor: string;
  completedTasks: TaskId[];
  isScanning: boolean;
  celebrate: boolean;
  reducedMotion: boolean;
  joystickInput: { x: number; y: number };
  isModalOpen: boolean;
  onNearStationChange: (station: StationDef | null) => void;
  onRoomChange: (room: string) => void;
  onUseStation: (station: StationDef) => void;
  botsRef?: MutableRefObject<BotPlayer[]>;
  bodiesRef?: MutableRefObject<DeadBody[]>;
  onNearBodyChange?: (body: DeadBody | null) => void;
  onNearBotChange?: (bot: BotPlayer | null) => void;
  onNearVentChange?: (ventIdx: number | null) => void;
  ventHopTriggerRef?: MutableRefObject<(() => void) | null>;
  onKillKey?: () => void;
  onUpdateBots?: (dt: number, px: number, py: number) => void;
  playerPosRef?: MutableRefObject<{ x: number; y: number }>;
  lightsSabotaged?: boolean;
  isImpostorPlayer?: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

function darkenHex(hex: string, factor = 0.65): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.floor(parseInt(clean.slice(0, 2), 16) * factor);
  const g = Math.floor(parseInt(clean.slice(2, 4), 16) * factor);
  const b = Math.floor(parseInt(clean.slice(4, 6), 16) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

export function Skeld2DCanvas({
  suitColor,
  completedTasks,
  isScanning,
  celebrate,
  reducedMotion,
  joystickInput,
  isModalOpen,
  onNearStationChange,
  onRoomChange,
  onUseStation,
  botsRef,
  bodiesRef,
  onNearBodyChange,
  onNearBotChange,
  onNearVentChange,
  ventHopTriggerRef,
  onKillKey,
  onUpdateBots,
  playerPosRef,
  lightsSabotaged = false,
  isImpostorPlayer = false,
}: Skeld2DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef({
    x: SPAWN_POINT.x,
    y: SPAWN_POINT.y,
    facing: 1,
    walkPhase: 0,
    isMoving: false,
  });
  const petRef = useRef({ x: SPAWN_POINT.x - 46, y: SPAWN_POINT.y + 14 });
  const keysRef = useRef<Record<string, boolean>>({});
  const nearRef = useRef<StationDef | null>(null);
  const nearBodyRef = useRef<DeadBody | null>(null);
  const nearBotRef = useRef<BotPlayer | null>(null);
  const nearVentRef = useRef<number | null>(null);
  const footstepTimerRef = useRef(0);
  const roomRef = useRef<string>("CAFETERIA");
  const customFaceImgRef = useRef<HTMLImageElement | null>(null);

  const propsRef = useRef({
    suitColor,
    completedTasks,
    isScanning,
    celebrate,
    reducedMotion,
    joystickInput,
    isModalOpen,
    onNearStationChange,
    onRoomChange,
    onUseStation,
    botsRef,
    bodiesRef,
    onNearBodyChange,
    onNearBotChange,
    onNearVentChange,
    ventHopTriggerRef,
    onKillKey,
    onUpdateBots,
    playerPosRef,
    lightsSabotaged,
    isImpostorPlayer,
  });
  propsRef.current = {
    suitColor,
    completedTasks,
    isScanning,
    celebrate,
    reducedMotion,
    joystickInput,
    isModalOpen,
    onNearStationChange,
    onRoomChange,
    onUseStation,
    botsRef,
    bodiesRef,
    onNearBodyChange,
    onNearBotChange,
    onNearVentChange,
    ventHopTriggerRef,
    onKillKey,
    onUpdateBots,
    playerPosRef,
    lightsSabotaged,
    isImpostorPlayer,
  };

  useEffect(() => {
    if (!ventHopTriggerRef) return;
    ventHopTriggerRef.current = () => {
      const idx = nearVentRef.current;
      if (idx === null || VENTS.length < 2) return;
      const nextIdx = (idx + 1) % VENTS.length;
      playerRef.current.x = VENTS[nextIdx].x;
      playerRef.current.y = VENTS[nextIdx].y;
    };
  }, [ventHopTriggerRef]);

  useEffect(() => {
    if (!MISSION_CONFIG.customCharacterImageUrl) return;
    const img = new Image();
    img.src = MISSION_CONFIG.customCharacterImageUrl;
    img.onload = () => {
      customFaceImgRef.current = img;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;
      if ((key === "e" || key === " ") && !propsRef.current.isModalOpen && nearRef.current) {
        e.preventDefault();
        propsRef.current.onUseStation(nearRef.current);
      } else if (key === "q" && !propsRef.current.isModalOpen) {
        e.preventDefault();
        propsRef.current.onKillKey?.();
      } else if (key === "v" && !propsRef.current.isModalOpen) {
        e.preventDefault();
        propsRef.current.ventHopTriggerRef?.current?.();
      }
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

    const wallSegments = buildWallSegments();
    const isPointInRooms = (px: number, py: number) =>
      ROOMS.some(
        (r) =>
          px > r.bounds.x + 1 &&
          px < r.bounds.x + r.bounds.w - 1 &&
          py > r.bounds.y + 1 &&
          py < r.bounds.y + r.bounds.h - 1
      );

    const topWalls = wallSegments.filter(
      (s) =>
        Math.abs(s.ay - s.by) < 0.1 &&
        !isPointInRooms((s.ax + s.bx) * 0.5, s.ay - 4) &&
        isPointInRooms((s.ax + s.bx) * 0.5, s.ay + 4)
    );
    const bottomWalls = wallSegments.filter(
      (s) =>
        Math.abs(s.ay - s.by) < 0.1 &&
        isPointInRooms((s.ax + s.bx) * 0.5, s.ay - 4) &&
        !isPointInRooms((s.ax + s.bx) * 0.5, s.ay + 4)
    );
    const leftWalls = wallSegments.filter(
      (s) =>
        Math.abs(s.ax - s.bx) < 0.1 &&
        !isPointInRooms(s.ax - 4, (s.ay + s.by) * 0.5) &&
        isPointInRooms(s.ax + 4, (s.ay + s.by) * 0.5)
    );
    const rightWalls = wallSegments.filter(
      (s) =>
        Math.abs(s.ax - s.bx) < 0.1 &&
        isPointInRooms(s.ax - 4, (s.ay + s.by) * 0.5) &&
        !isPointInRooms(s.ax + 4, (s.ay + s.by) * 0.5)
    );

    const stars: Star[] = Array.from({ length: 220 }, () => ({
      x: Math.random() * 2600 - 200,
      y: Math.random() * 1800 - 150,
      r: 0.8 + Math.random() * 2.1,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const {
        suitColor: color,
        completedTasks: doneTasks,
        isScanning: scanning,
        celebrate: isCelebrate,
        reducedMotion: noMotion,
        joystickInput: joy,
        isModalOpen: modalOpen,
      } = propsRef.current;

      const p = playerRef.current;

      // 1. Movement Update
      let vx = 0;
      let vy = 0;
      if (!modalOpen) {
        const k = keysRef.current;
        if (k["w"] || k["arrowup"]) vy -= 1;
        if (k["s"] || k["arrowdown"]) vy += 1;
        if (k["a"] || k["arrowleft"]) vx -= 1;
        if (k["d"] || k["arrowright"]) vx += 1;

        if (Math.abs(joy.x) > 0.08 || Math.abs(joy.y) > 0.08) {
          vx = joy.x;
          vy = joy.y;
        }
      }

      const len = Math.hypot(vx, vy);
      if (len > 0.01) {
        const speed = 285;
        const nx = (vx / Math.max(1, len)) * speed * dt;
        const ny = (vy / Math.max(1, len)) * speed * dt;

        if (isWalkable(p.x + nx, p.y)) p.x += nx;
        if (isWalkable(p.x, p.y + ny)) p.y += ny;

        if (Math.abs(vx) > 0.05) p.facing = vx >= 0 ? 1 : -1;
        p.isMoving = true;
        p.walkPhase += dt * 14;
        footstepTimerRef.current += dt;
        if (footstepTimerRef.current >= 0.36) {
          footstepTimerRef.current = 0;
          sfx.playFootstep();
        }
      } else {
        p.isMoving = false;
        footstepTimerRef.current = 0.28;
      }

      if (propsRef.current.playerPosRef) {
        propsRef.current.playerPosRef.current = { x: p.x, y: p.y };
      }

      // Pet smoothly follows behind player
      const targetPetX = p.x - p.facing * 48;
      const targetPetY = p.y + 18;
      petRef.current.x += (targetPetX - petRef.current.x) * Math.min(1, dt * 5.5);
      petRef.current.y += (targetPetY - petRef.current.y) * Math.min(1, dt * 5.5);

      const currentRoom = getCurrentRoomName(p.x, p.y);
      if (currentRoom !== roomRef.current) {
        roomRef.current = currentRoom;
        propsRef.current.onRoomChange(currentRoom);
      }

      let nearest: StationDef | null = null;
      let bestDist = Infinity;
      for (const st of STATIONS) {
        const d = Math.hypot(p.x - st.x, p.y - st.y);
        if (d <= st.radius && d < bestDist) {
          bestDist = d;
          nearest = st;
        }
      }
      if (nearest?.id !== nearRef.current?.id) {
        nearRef.current = nearest;
        propsRef.current.onNearStationChange(nearest);
      }

      // 1b. AI Bots Update & Nearest Unreported Dead Body Check (only when active gameplay is running)
      if (!modalOpen) {
        propsRef.current.onUpdateBots?.(dt, p.x, p.y);
      }

      const bodies = propsRef.current.bodiesRef?.current ?? [];
      let nearestBody: DeadBody | null = null;
      let bestBodyDist = Infinity;
      for (const body of bodies) {
        if (body.reported) continue;
        const d = Math.hypot(p.x - body.x, p.y - body.y);
        if (d <= 85 && d < bestBodyDist) {
          bestBodyDist = d;
          nearestBody = body;
        }
      }
      if (nearestBody?.id !== nearBodyRef.current?.id) {
        nearBodyRef.current = nearestBody;
        propsRef.current.onNearBodyChange?.(nearestBody);
      }

      // 1c. Nearest Alive Bot Check (for Impostor KILL)
      const botsList = propsRef.current.botsRef?.current ?? [];
      let nearestBot: BotPlayer | null = null;
      let bestBotDist = Infinity;
      for (const bot of botsList) {
        if (!bot.alive) continue;
        const d = Math.hypot(p.x - bot.x, p.y - bot.y);
        if (d <= 90 && d < bestBotDist) {
          bestBotDist = d;
          nearestBot = bot;
        }
      }
      if (nearestBot?.id !== nearBotRef.current?.id) {
        nearBotRef.current = nearestBot;
        propsRef.current.onNearBotChange?.(nearestBot);
      }

      // 1d. Nearest Vent Check (for Impostor / Engineer VENT)
      let nearestVent: number | null = null;
      for (let vi = 0; vi < VENTS.length; vi++) {
        if (Math.hypot(p.x - VENTS[vi].x, p.y - VENTS[vi].y) <= 80) {
          nearestVent = vi;
          break;
        }
      }
      if (nearestVent !== nearVentRef.current) {
        nearVentRef.current = nearestVent;
        propsRef.current.onNearVentChange?.(nearestVent);
      }

      // 2. Clear & Camera Transform
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.fillStyle = "#040711";
      ctx.fillRect(0, 0, vw, vh);

      const camX = vw / 2 - p.x;
      const camY = vh / 2 - p.y;

      ctx.save();
      ctx.translate(camX, camY);

      // 3. Deep Space Stars
      stars.forEach((s) => {
        ctx.fillStyle = `rgba(226, 240, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Space Fireworks in Celebration Mode
      if (isCelebrate && !noMotion) {
        const t = now / 1000;
        const bursts = [
          { x: 1850, y: 110, c: "#38e8ff" },
          { x: 2050, y: 260, c: "#f5c451" },
          { x: 1750, y: 460, c: "#ec4899" },
        ];
        bursts.forEach((b, bi) => {
          const cycle = (t * 0.65 + bi * 0.33) % 1;
          ctx.fillStyle = b.c;
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2;
            const dist = cycle * 95;
            ctx.globalAlpha = Math.max(0, 1 - cycle);
            ctx.beginPath();
            ctx.arc(b.x + Math.cos(ang) * dist, b.y + Math.sin(ang) * dist, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
      }

      // 4. 2.5D Oblique Outer Hull & Dark Top Wall Caps (#1b2029)
      ctx.fillStyle = "#080b10";
      ROOMS.forEach((r) => {
        ctx.fillRect(r.bounds.x - 28, r.bounds.y - 32, r.bounds.w + 56, r.bounds.h + 60);
      });
      ctx.fillStyle = "#1b2029";
      ROOMS.forEach((r) => {
        ctx.fillRect(r.bounds.x - 22, r.bounds.y - 26, r.bounds.w + 44, r.bounds.h + 48);
      });

      // 5. Room Floors + Metal Panel Grid + Hallway Details + Doorways
      ROOMS.forEach((r) => {
        ctx.fillStyle = r.floorColor;
        ctx.fillRect(r.bounds.x, r.bounds.y, r.bounds.w, r.bounds.h);

        // Tile grid lines
        ctx.strokeStyle = "rgba(11, 14, 20, 0.28)";
        ctx.lineWidth = 2;
        for (let gx = r.bounds.x; gx < r.bounds.x + r.bounds.w; gx += 64) {
          ctx.beginPath();
          ctx.moveTo(gx, r.bounds.y);
          ctx.lineTo(gx, r.bounds.y + r.bounds.h);
          ctx.stroke();
        }
        for (let gy = r.bounds.y; gy < r.bounds.y + r.bounds.h; gy += 64) {
          ctx.beginPath();
          ctx.moveTo(r.bounds.x, gy);
          ctx.lineTo(r.bounds.x + r.bounds.w, gy);
          ctx.stroke();
        }
      });

      // Hallway grating, pipes & directional markings
      drawHallwayDetails(ctx);

      // Doorway thresholds & frames
      drawDoorwayThresholds(ctx);

      // 24px Visible Front Wall Faces (#343d4d) with vertical panel seams & soft floor drop shadows
      for (const s of topWalls) {
        const x = Math.min(s.ax, s.bx);
        const w = Math.abs(s.bx - s.ax);
        const y = s.ay;

        // Soft floor drop shadow below front wall
        const grad = ctx.createLinearGradient(0, y + 24, 0, y + 38);
        grad.addColorStop(0, "rgba(0, 0, 0, 0.34)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y + 24, w, 14);

        // 24px front wall face
        ctx.fillStyle = "#343d4d";
        ctx.fillRect(x, y, w, 24);

        // Top bevel highlight & bottom baseboard
        ctx.fillStyle = "#485468";
        ctx.fillRect(x, y, w, 3);
        ctx.fillStyle = "#1e2430";
        ctx.fillRect(x, y + 20, w, 4);

        // Vertical panel seams every 48px
        for (let sx = x + 48; sx < x + w - 8; sx += 48) {
          ctx.fillStyle = "#232a36";
          ctx.fillRect(sx, y + 2, 2, 18);
          ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
          ctx.fillRect(sx + 2, y + 2, 1, 18);
        }

        // Crisp top ink edge
        ctx.fillStyle = "#080b10";
        ctx.fillRect(x, y - 2, w, 2);
      }

      // Soft floor shadows & ink edges on left, right, and bottom walls
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      for (const s of leftWalls) {
        const y = Math.min(s.ay, s.by);
        const h = Math.abs(s.by - s.ay);
        ctx.fillRect(s.ax, y, 8, h);
      }
      for (const s of rightWalls) {
        const y = Math.min(s.ay, s.by);
        const h = Math.abs(s.by - s.ay);
        ctx.fillRect(s.ax - 8, y, 8, h);
      }

      ctx.strokeStyle = "#080b10";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const s of [...leftWalls, ...rightWalls, ...bottomWalls]) {
        ctx.moveTo(s.ax, s.ay);
        ctx.lineTo(s.bx, s.by);
      }
      ctx.stroke();

      // Subtle room labels
      ROOMS.forEach((r) => {
        if (r.name) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.13)";
          ctx.font = "bold 22px monospace";
          ctx.textAlign = "center";
          ctx.fillText(r.name, r.bounds.x + r.bounds.w / 2, r.bounds.y + 54);
        }
      });

      // 6. Rich Skeld Room Props (Tables, Beds, Crates, Monitors, Cables)
      drawSkeldRoomProps(ctx, now, scanning);

      // 7. Vents
      VENTS.forEach((v) => {
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(v.x - 22, v.y - 12, 48, 32);
        ctx.fillStyle = "#64748b";
        ctx.strokeStyle = "#0b0e14";
        ctx.lineWidth = 3.5;
        ctx.fillRect(v.x - 24, v.y - 16, 48, 32);
        ctx.strokeRect(v.x - 24, v.y - 16, 48, 32);
        ctx.fillStyle = "#0f172a";
        for (let i = -10; i <= 10; i += 10) {
          ctx.fillRect(v.x - 16, v.y + i - 2, 32, 4);
        }
      });

      // 8. Cafeteria Central Emergency Table (Red Button under Glass Cover)
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(1100, 350, 74, 68, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#7a899e";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(1100, 340, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner bevel ring on emergency table
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(1100, 340, 56, 0, Math.PI * 2);
      ctx.stroke();

      // Button housing
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 3;
      ctx.fillRect(1078, 318, 44, 44);
      ctx.strokeRect(1078, 318, 44, 44);

      // Red Emergency Button
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(1100, 340, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f87171";
      ctx.beginPath();
      ctx.arc(1096, 336, 5, 0, Math.PI * 2);
      ctx.fill();

      // Translucent Glass Cover Dome over button
      ctx.fillStyle = "rgba(186, 230, 253, 0.24)";
      ctx.strokeStyle = "rgba(224, 242, 254, 0.65)";
      ctx.lineWidth = 2;
      ctx.fillRect(1082, 322, 36, 36);
      ctx.strokeRect(1082, 322, 36, 36);
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.moveTo(1085, 325);
      ctx.lineTo(1098, 325);
      ctx.lineTo(1085, 338);
      ctx.closePath();
      ctx.fill();

      // 9. Interactive Task Stations
      STATIONS.forEach((st) => {
        if (st.id === "emergency") return;
        const isNear = nearRef.current?.id === st.id;
        const isDone = doneTasks.includes(st.id);

        ctx.save();
        ctx.translate(st.x, st.y);

        if (st.id === "medbay") {
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.arc(0, 0, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = scanning ? "#39e75f" : isNear ? "#facc15" : "#38e8ff";
          ctx.lineWidth = isNear ? 5 : 3.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = isDone ? "#39e75f" : isNear ? "#facc15" : st.color;
          ctx.lineWidth = isNear ? 5 : 3.5;
          ctx.fillRect(-30, -24, 60, 48);
          ctx.strokeRect(-30, -24, 60, 48);

          ctx.fillStyle = isDone ? "#39e75f" : st.color;
          ctx.fillRect(-18, -14, 36, 18);
        }

        if (!isDone) {
          ctx.fillStyle = "#f5c451";
          ctx.strokeStyle = "#0b0e14";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, -46, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#090d16";
          ctx.font = "bold 15px monospace";
          ctx.textAlign = "center";
          ctx.fillText("!", 0, -41);
        }
        ctx.restore();
      });

      // 9b. Dead Bodies & AI Crewmate Bots (drawn BEFORE shadow mask so walls hide them)
      for (const body of bodies) {
        if (body.reported) continue;
        drawDeadBody(ctx, body, nearBodyRef.current?.id === body.id);
      }

      const bots = propsRef.current.botsRef?.current ?? [];
      for (const bot of bots) {
        if (!bot.alive) continue;
        const botLegOffset = bot.isMoving && !noMotion ? Math.sin(bot.walkPhase) * 6 : 0;
        const botBodyBob = bot.isMoving && !noMotion ? Math.abs(Math.sin(bot.walkPhase)) * 3 : 0;

        // Visual role & task cues (MedBay scan, Vitals tablet, Tracker ping, Task progress)
        if (bot.activeAction === "scan") {
          const scanWave = (Math.sin(performance.now() * 0.008) + 1) * 0.5;
          ctx.save();
          ctx.strokeStyle = "rgba(57, 231, 95, 0.75)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(bot.x, bot.y + 18, 24, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(bot.x, bot.y + 16 - scanWave * 36, 22, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (bot.activeAction === "vitals") {
          ctx.save();
          ctx.fillStyle = "rgba(56, 232, 255, 0.28)";
          ctx.beginPath();
          ctx.arc(bot.x, bot.y - 6, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (bot.activeAction === "track") {
          const pulse = ((performance.now() * 0.002) % 1) * 24 + 14;
          ctx.save();
          ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bot.x, bot.y, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawAmongUsCrewmate(
          ctx,
          bot.x,
          bot.y - botBodyBob,
          1.0,
          bot.facing,
          bot.color,
          botLegOffset,
          null
        );

        if (bot.activeAction === "task") {
          ctx.save();
          ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
          ctx.fillRect(bot.x - 16, bot.y - 56, 32, 5);
          const pct = Math.min(1, Math.max(0.15, 1 - bot.pauseTimer / 4));
          ctx.fillStyle = "#4ade80";
          ctx.fillRect(bot.x - 15, bot.y - 55, 30 * pct, 3);
          ctx.restore();
        }

        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(bot.name, bot.x + 1, bot.y - 43);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(bot.name, bot.x, bot.y - 44);
      }

      // 9.5 Room-Specific Ambient Colored Light Pools (turned off during Lights Sabotage!)
      if (!propsRef.current.lightsSabotaged) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const roomLights = [
          { x: 1100, y: 340, r: 240, c: "rgba(186, 230, 253, 0.10)" }, // Cafeteria overhead
          { x: 415, y: 365, r: 170, c: scanning ? "rgba(57, 231, 95, 0.24)" : "rgba(56, 232, 255, 0.12)" }, // MedBay
          { x: 245, y: 740, r: 150, c: "rgba(56, 232, 255, 0.14)" }, // Security CRT
          { x: 680, y: 1030, r: 175, c: "rgba(245, 196, 81, 0.13)" }, // Electrical hazard
          { x: 1270, y: 750, r: 165, c: "rgba(57, 231, 95, 0.13)" }, // Admin map table
          { x: 1890, y: 340, r: 180, c: "rgba(96, 165, 250, 0.14)" }, // Navigation starlight
        ];
        for (const rl of roomLights) {
          const g = ctx.createRadialGradient(rl.x, rl.y, 10, rl.x, rl.y, rl.r);
          g.addColorStop(0, rl.c);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(rl.x, rl.y, rl.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 10. Real-Time Raycasted Wall Shadows + Smooth Radial Vision Falloff
      if (!isCelebrate) {
        const sab = propsRef.current.lightsSabotaged;
        const visionScale =
          sab && !propsRef.current.isImpostorPlayer
            ? 0.42
            : sab
              ? 0.82
              : 1.0;
        const visionRadius = Math.max(vw, vh) * 0.48 * visionScale;
        const poly = computeVisibilityPolygon(p.x, p.y, visionRadius, wallSegments);

        if (poly.length > 2) {
          // Smooth radial darkness gradient inside the visible area
          ctx.save();
          const visGrad = ctx.createRadialGradient(
            p.x,
            p.y,
            visionRadius * 0.22,
            p.x,
            p.y,
            visionRadius * 0.98
          );
          visGrad.addColorStop(0, sab ? "rgba(2, 4, 14, 0.44)" : "rgba(4, 7, 17, 0)");
          visGrad.addColorStop(0.65, sab ? "rgba(2, 4, 14, 0.68)" : "rgba(4, 7, 17, 0.18)");
          visGrad.addColorStop(1, sab ? "rgba(2, 4, 14, 0.94)" : "rgba(4, 7, 17, 0.78)");
          ctx.fillStyle = visGrad;
          ctx.beginPath();
          ctx.moveTo(poly[0].x, poly[0].y);
          for (let i = 1; i < poly.length; i++) {
            ctx.lineTo(poly[i].x, poly[i].y);
          }
          ctx.closePath();
          ctx.fill();

          // Hard raycasted wall shadow outside line-of-sight
          ctx.beginPath();
          ctx.rect(p.x - vw, p.y - vh, vw * 2, vh * 2);
          ctx.moveTo(poly[0].x, poly[0].y);
          for (let i = 1; i < poly.length; i++) {
            ctx.lineTo(poly[i].x, poly[i].y);
          }
          ctx.closePath();
          ctx.fillStyle = sab ? "rgba(2, 3, 10, 0.95)" : "rgba(4, 7, 17, 0.86)";
          ctx.fill("evenodd");
          ctx.restore();
        }
      }

      // Subtle Emergency Red Alert Pulse when an unreported body exists
      const hasUnreportedBody = (propsRef.current.bodiesRef?.current ?? []).some(
        (b) => !b.reported
      );
      if (hasUnreportedBody && !isCelebrate && !noMotion) {
        const pulseAlpha = (Math.sin(now / 320) * 0.5 + 0.5) * 0.08;
        ctx.fillStyle = `rgba(239, 68, 68, ${pulseAlpha})`;
        ctx.fillRect(p.x - vw, p.y - vh, vw * 2, vh * 2);
      }

      // 11. Cute Puppy Pet & Main Two-Tone Cel-Shaded Crewmate (drawn over shadow mask)
      const petBob = noMotion ? 0 : Math.abs(Math.sin(now / 160)) * 3.5;
      drawPuppyPet(
        ctx,
        petRef.current.x,
        petRef.current.y - petBob,
        p.facing,
        color,
        p.isMoving && !noMotion,
        now
      );

      const legOffset = p.isMoving && !noMotion ? Math.sin(p.walkPhase) * 6 : 0;
      const bodyBob = p.isMoving && !noMotion ? Math.abs(Math.sin(p.walkPhase)) * 3 : 0;
      drawAmongUsCrewmate(
        ctx,
        p.x,
        p.y - bodyBob,
        1.0,
        p.facing,
        color,
        legOffset,
        customFaceImgRef.current
      );

      // Live MedBay Scan Beam
      if (scanning && !noMotion) {
        const scanY = p.y - 25 + Math.sin(now / 160) * 28;
        ctx.strokeStyle = "#39e75f";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x - 34, scanY);
        ctx.lineTo(p.x + 34, scanY);
        ctx.stroke();
      }

      // Player Nameplate
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "center";
      ctx.fillText(MISSION_CONFIG.crewmateName, p.x + 1, p.y - 43);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(MISSION_CONFIG.crewmateName, p.x, p.y - 44);

      ctx.restore();

      // 12. Yellow Task Direction Arrow
      const nextStation = STATIONS.find(
        (st) => st.id !== "emergency" && !doneTasks.includes(st.id as TaskId)
      );
      if (nextStation) {
        const dx = nextStation.x - p.x;
        const dy = nextStation.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 95) {
          const angle = Math.atan2(dy, dx);
          const arrowDist = Math.min(vw, vh) * 0.31;
          const ax = vw / 2 + Math.cos(angle) * arrowDist;
          const ay = vh / 2 + Math.sin(angle) * arrowDist;

          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(angle);
          ctx.fillStyle = "#f5c451";
          ctx.strokeStyle = "#0b0e14";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(13, 0);
          ctx.lineTo(-9, -9);
          ctx.lineTo(-5, 0);
          ctx.lineTo(-9, 9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 block" />;
}

function drawPuppyPet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  collarColor: string,
  isMoving: boolean,
  now: number
) {
  const pawSwing = isMoving ? Math.sin(now / 85) * 3.5 : 0;
  const tailWag = Math.sin(now / 110) * 0.45;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // Soft ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 14, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wagging Tail
  ctx.save();
  ctx.translate(-12, -1);
  ctx.rotate(tailWag);
  ctx.fillStyle = "#d89b49";
  ctx.strokeStyle = "#090d16";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-4, -4, 5.5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Paws (back & front)
  ctx.fillStyle = "#d89b49";
  ctx.strokeStyle = "#090d16";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-9 - pawSwing, 5, 5.5, 8, 2.5);
  ctx.roundRect(4 + pawSwing, 5, 5.5, 8, 2.5);
  ctx.fill();
  ctx.stroke();

  // Plump Puppy Body
  ctx.fillStyle = "#f6c478";
  ctx.beginPath();
  ctx.ellipse(-1, 2, 12.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Collar matching player suit
  ctx.fillStyle = collarColor;
  ctx.beginPath();
  ctx.roundRect(3, -5, 7, 5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Cute Round Puppy Head
  ctx.fillStyle = "#f6c478";
  ctx.beginPath();
  ctx.arc(8, -8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Floppy Brown Ear
  ctx.fillStyle = "#7c471f";
  ctx.beginPath();
  ctx.ellipse(3.5, -7.5, 4, 6.8, 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute Snout Patch
  ctx.fillStyle = "#fde6bd";
  ctx.beginPath();
  ctx.ellipse(14.5, -6, 4.5, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shiny Black Nose & Eye
  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.arc(17.5, -7.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(11.5, -10.5, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(12.2, -11.2, 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAmongUsCrewmate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  facing: number,
  color: string,
  legOffset: number,
  customFace: HTMLImageElement | null
) {
  const shadowColor = darkenHex(color, 0.62);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  // Drop Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  ctx.beginPath();
  ctx.ellipse(0, 27, 21, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Backpack (two-tone shaded)
  ctx.fillStyle = shadowColor;
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-25, -12, 13, 27, 6);
  ctx.fill();
  ctx.stroke();

  // Left & Right Legs
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-13, 12 + legOffset * 0.5, 11, 15, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(2, 12 - legOffset * 0.5, 11, 15, 5);
  ctx.fill();
  ctx.stroke();

  // Main Body (base shadow fill, then bright upper cel-shaded highlight)
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-16, -24, 32, 41, 16);
  ctx.fill();

  // Bright cel-shaded upper half
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-16, -24, 32, 41, 16);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(4, -10, 20, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp Ink Outline
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-16, -24, 32, 41, 16);
  ctx.stroke();

  // Visor or Custom Face
  if (customFace) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(3, -10, 13, 0, Math.PI * 2);
    ctx.clip();
    ctx.scale(facing, 1);
    ctx.drawImage(customFace, -13, -23, 26, 26);
    ctx.restore();
  } else {
    // Lower darker visor base
    ctx.fillStyle = "#5aa8c4";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-2, -17, 22, 14, 7);
    ctx.fill();

    // Upper bright cyan visor
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-2, -17, 22, 14, 7);
    ctx.clip();
    ctx.fillStyle = "#9ce8ff";
    ctx.fillRect(-2, -17, 22, 9);
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(-2, -17, 22, 14, 7);
    ctx.stroke();

    // Dual Glossy Highlights
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.beginPath();
    ctx.roundRect(4, -15, 11, 4, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(14, -9.5, 4, 3, 1.5);
    ctx.fill();
  }

  ctx.restore();
}

function drawDeadBody(
  ctx: CanvasRenderingContext2D,
  body: DeadBody,
  isHighlighted: boolean
) {
  const shadowColor = darkenHex(body.color, 0.62);

  ctx.save();
  ctx.translate(body.x, body.y + 8);

  // Highlight ring when player is within report range
  if (isHighlighted) {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Drop Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  ctx.beginPath();
  ctx.ellipse(0, 12, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Backpack lying on left
  ctx.fillStyle = shadowColor;
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-25, -4, 12, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-12, 6, 10, 11, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = body.color;
  ctx.beginPath();
  ctx.roundRect(3, 6, 10, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Lower half of torso
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.roundRect(-16, -8, 32, 18, 8);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-16, -8, 32, 18, 8);
  ctx.clip();
  ctx.fillStyle = body.color;
  ctx.beginPath();
  ctx.ellipse(4, -2, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-16, -8, 32, 18, 8);
  ctx.stroke();

  // Cut cross-section
  ctx.fillStyle = "#991b1b";
  ctx.beginPath();
  ctx.ellipse(0, -8, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White Bone sticking out
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-4, -22, 8, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Bone knobs
  ctx.beginPath();
  ctx.arc(-4, -22, 4.5, 0, Math.PI * 2);
  ctx.arc(4, -22, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
