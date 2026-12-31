import { VENTS, getCurrentRoomName } from "@/game/skeldMap";
import { getBrain } from "@/game/characterBrains";

export type AmongUsRole =
  | "Crewmate"
  | "Engineer"
  | "Scientist"
  | "Tracker"
  | "Noisemaker"
  | "Impostor";

export interface BotPlayer {
  id: string;
  name: string;
  color: string;
  role: AmongUsRole;
  x: number;
  y: number;
  facing: 1 | -1;
  walkPhase: number;
  isMoving: boolean;
  isImpostor: boolean;
  alive: boolean;
  waypointIdx: number;
  route: { x: number; y: number }[];
  pauseTimer: number;
  activeAction?: "task" | "scan" | "vitals" | "track" | null;
  currentRoom: string;
  lastSeenRoom: string;
  witnessLog: { targetName: string; room: string; time: number }[];
}

export interface DeadBody {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  room: string;
  reported: boolean;
}

const BOT_ROUTES: { id: string; name: string; color: string; route: { x: number; y: number }[] }[] = [
  {
    id: "bot-red",
    name: "Madhu",
    color: "#ef4444",
    route: [
      { x: 1020, y: 340 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 650 },
      { x: 1100, y: 420 },
    ],
  },
  {
    id: "bot-blue",
    name: "Tobi",
    color: "#3b82f6",
    route: [
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 845 },
      { x: 245, y: 760 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 340 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 650 },
    ],
  },
  {
    id: "bot-green",
    name: "Sri",
    color: "#16a34a",
    route: [
      { x: 1100, y: 1080 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 650 },
      { x: 1100, y: 340 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 340 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
    ],
  },
  {
    id: "bot-orange",
    name: "Selvi",
    color: "#f97316",
    route: [
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 845 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 340 },
      { x: 1520, y: 340 },
    ],
  },
  {
    id: "bot-yellow",
    name: "Lakshan",
    color: "#eab308",
    route: [
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 650 },
      { x: 1100, y: 420 },
      { x: 700, y: 330 },
    ],
  },
  {
    id: "bot-purple",
    name: "Priyan",
    color: "#a855f7",
    route: [
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 650 },
      { x: 1100, y: 420 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
    ],
  },
  {
    id: "bot-cyan",
    name: "Kavi",
    color: "#22d3ee",
    route: [
      { x: 1220, y: 340 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1180, y: 340 },
      { x: 1100, y: 650 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 740 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
    ],
  },
  {
    id: "bot-white",
    name: "Divya",
    color: "#e2e8f0",
    route: [
      { x: 245, y: 760 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 340 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 650 },
      { x: 1100, y: 1080 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 845 },
    ],
  },
  {
    id: "bot-lime",
    name: "Arun",
    color: "#39e75f",
    route: [
      { x: 680, y: 1030 },
      { x: 500, y: 845 },
      { x: 245, y: 760 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
    ],
  },
  {
    id: "bot-pink",
    name: "Nila",
    color: "#f472b6",
    route: [
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 340 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 650 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 650 },
      { x: 1100, y: 340 },
      { x: 700, y: 330 },
    ],
  },
  {
    id: "bot-maroon",
    name: "Vikram",
    color: "#881337",
    route: [
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 845 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 340 },
      { x: 1100, y: 650 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 420 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
    ],
  },
  {
    id: "bot-banana",
    name: "Meera",
    color: "#fef08a",
    route: [
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 340 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 1080 },
      { x: 1100, y: 420 },
      { x: 1520, y: 340 },
    ],
  },
  {
    id: "bot-coral",
    name: "Karthik",
    color: "#fb7185",
    route: [
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
      { x: 1100, y: 420 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 340 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
      { x: 500, y: 845 },
      { x: 245, y: 760 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
    ],
  },
  {
    id: "bot-gray",
    name: "Ananya",
    color: "#94a3b8",
    route: [
      { x: 1100, y: 1080 },
      { x: 1100, y: 650 },
      { x: 1100, y: 340 },
      { x: 700, y: 330 },
      { x: 415, y: 365 },
      { x: 410, y: 650 },
      { x: 245, y: 760 },
      { x: 500, y: 845 },
      { x: 680, y: 1030 },
      { x: 680, y: 845 },
      { x: 410, y: 845 },
      { x: 410, y: 650 },
      { x: 415, y: 365 },
      { x: 700, y: 330 },
      { x: 1100, y: 420 },
      { x: 1520, y: 340 },
      { x: 1840, y: 350 },
      { x: 1520, y: 340 },
      { x: 1100, y: 420 },
      { x: 1100, y: 770 },
      { x: 1360, y: 770 },
      { x: 1100, y: 770 },
    ],
  },
];

const CREW_ROLE_POOL: AmongUsRole[] = [
  "Engineer",
  "Scientist",
  "Tracker",
  "Noisemaker",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
  "Crewmate",
];

let lastKillTime = 0;
let nextKillCooldown = 18;
let lastSabotageTime = 0;
let nextSabotageCooldown = 24;
const lastVentTimes = new Map<string, number>();
const nextVentCooldowns = new Map<string, number>();

export function createInitialBots(impostorCount = 3): BotPlayer[] {
  const eligibleIndices = BOT_ROUTES.map((b, idx) => (b.name !== "Tobi" ? idx : -1)).filter(
    (idx) => idx !== -1
  );
  for (let i = eligibleIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [eligibleIndices[i], eligibleIndices[j]] = [eligibleIndices[j], eligibleIndices[i]];
  }
  const impostorIndices = new Set<number>(eligibleIndices.slice(0, impostorCount));

  const shuffledRoles = [...CREW_ROLE_POOL];
  for (let i = shuffledRoles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledRoles[i], shuffledRoles[j]] = [shuffledRoles[j], shuffledRoles[i]];
  }

  lastKillTime = 0;
  nextKillCooldown = 10 + Math.random() * 4;
  lastVentTimes.clear();
  nextVentCooldowns.clear();

  let crewRoleIdx = 0;
  return BOT_ROUTES.map((cfg, idx) => {
    const start = cfg.route[0];
    const startRoom = getCurrentRoomName(start.x, start.y);
    const isImpostor = impostorIndices.has(idx);
    const role: AmongUsRole = isImpostor ? "Impostor" : (shuffledRoles[crewRoleIdx++] ?? "Crewmate");
    return {
      id: cfg.id,
      name: cfg.name,
      color: cfg.color,
      role,
      x: start.x,
      y: start.y,
      facing: 1,
      walkPhase: Math.random() * Math.PI * 2,
      isMoving: false,
      isImpostor,
      alive: true,
      waypointIdx: 1 % cfg.route.length,
      route: cfg.route.map((pt) => ({ ...pt })),
      pauseTimer: 0.6 + Math.random() * 1.4,
      activeAction: null,
      currentRoom: startRoom,
      lastSeenRoom: startRoom,
      witnessLog: [],
    };
  });
}

export interface BotTickResult {
  reportedBy?: BotPlayer;
  body?: DeadBody;
  sabotageLights?: boolean;
}

export function updateBots(
  bots: BotPlayer[],
  bodies: DeadBody[],
  dt: number,
  playerPos: { x: number; y: number },
  gameTime: number,
  lightsAlreadySabotaged = false
): BotTickResult | null {
  if (gameTime < lastKillTime) {
    lastKillTime = 0;
    nextKillCooldown = 18 + Math.random() * 6;
    lastSabotageTime = 0;
    nextSabotageCooldown = 24 + Math.random() * 8;
    lastVentTimes.clear();
    nextVentCooldowns.clear();
  }

  const botSpeedBase = 125;

  for (const bot of bots) {
    if (!bot.alive || bot.route.length === 0) {
      bot.isMoving = false;
      continue;
    }

    const brain = getBrain(bot.name);
    const botSpeed = botSpeedBase * brain.speedMultiplier;

    if (bot.pauseTimer > 0) {
      bot.pauseTimer = Math.max(0, bot.pauseTimer - dt);
      bot.isMoving = false;
      if (bot.pauseTimer <= 0) {
        bot.activeAction = null;
      }
    } else {
      bot.activeAction = null;
      const target = bot.route[bot.waypointIdx];
      const dx = target.x - bot.x;
      const dy = target.y - bot.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 6) {
        bot.x = target.x;
        bot.y = target.y;
        bot.waypointIdx = (bot.waypointIdx + 1) % bot.route.length;
        const inTaskRoom = ["MEDBAY", "ADMIN", "SECURITY", "ELECTRICAL", "NAVIGATION", "STORAGE"].includes(bot.currentRoom);
        if (inTaskRoom) {
          bot.pauseTimer =
            brain.taskPauseMin + Math.random() * (brain.taskPauseMax - brain.taskPauseMin);
          bot.activeAction =
            bot.currentRoom === "MEDBAY" && !bot.isImpostor ? "scan" : "task";
        } else if (bot.role === "Scientist" && Math.random() < 0.45) {
          bot.pauseTimer = 1.6 + Math.random() * 1.4;
          bot.activeAction = "vitals";
        } else if (bot.role === "Tracker" && Math.random() < 0.4) {
          bot.pauseTimer = 1.4 + Math.random() * 1.2;
          bot.activeAction = "track";
        } else {
          bot.pauseTimer = 0.4 + Math.random() * 0.8;
          bot.activeAction = null;
        }
        bot.isMoving = false;
      } else {
        const step = Math.min(dist, botSpeed * dt);
        bot.x += (dx / dist) * step;
        bot.y += (dy / dist) * step;
        if (Math.abs(dx) > 0.5) {
          bot.facing = dx >= 0 ? 1 : -1;
        }
        bot.isMoving = true;
        bot.walkPhase += dt * 12;
      }
    }

    // Venting for Engineer & Impostor bots (every ~12-18s when within 75px of a vent)
    if (bot.role === "Engineer" || bot.role === "Impostor") {
      const lastVent = lastVentTimes.get(bot.id) ?? 0;
      let ventCooldown = nextVentCooldowns.get(bot.id);
      if (ventCooldown === undefined) {
        ventCooldown = 12 + Math.random() * 6;
        nextVentCooldowns.set(bot.id, ventCooldown);
      }

      if (gameTime - lastVent >= ventCooldown && VENTS.length > 1) {
        const nearVentIdx = VENTS.findIndex(
          (v) => Math.hypot(bot.x - v.x, bot.y - v.y) <= 75
        );
        if (nearVentIdx !== -1) {
          const otherIndices = VENTS.map((_, i) => i).filter((i) => i !== nearVentIdx);
          const destVent = VENTS[otherIndices[Math.floor(Math.random() * otherIndices.length)]];
          bot.x = destVent.x;
          bot.y = destVent.y;

          // Update waypointIdx to the closest route point from the destination vent
          let bestWpIdx = 0;
          let bestWpDist = Infinity;
          for (let i = 0; i < bot.route.length; i++) {
            const d = Math.hypot(bot.route[i].x - bot.x, bot.route[i].y - bot.y);
            if (d < bestWpDist) {
              bestWpDist = d;
              bestWpIdx = i;
            }
          }
          bot.waypointIdx = bestWpIdx;
          bot.pauseTimer = 0.5 + Math.random() * 0.5;
          bot.isMoving = false;

          lastVentTimes.set(bot.id, gameTime);
          nextVentCooldowns.set(bot.id, 12 + Math.random() * 6);
        }
      }
    }

    const room = getCurrentRoomName(bot.x, bot.y);
    if (room !== "HALLWAY" && room !== bot.currentRoom) {
      bot.lastSeenRoom = room;
    }
    bot.currentRoom = room;
  }

  // Witness Memory: record sightings when two alive bots are within 140px
  for (let i = 0; i < bots.length; i++) {
    const a = bots[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < bots.length; j++) {
      const b = bots[j];
      if (!b.alive) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) <= 140) {
        const roomA = a.currentRoom !== "HALLWAY" ? a.currentRoom : a.lastSeenRoom;
        const roomB = b.currentRoom !== "HALLWAY" ? b.currentRoom : b.lastSeenRoom;

        const recentA = a.witnessLog.some(
          (w) => w.targetName === b.name && gameTime - w.time < 5
        );
        if (!recentA) {
          a.witnessLog.push({ targetName: b.name, room: roomB, time: gameTime });
          if (a.witnessLog.length > 6) a.witnessLog.shift();
        }

        const recentB = b.witnessLog.some(
          (w) => w.targetName === a.name && gameTime - w.time < 5
        );
        if (!recentB) {
          b.witnessLog.push({ targetName: a.name, room: roomA, time: gameTime });
          if (b.witnessLog.length > 6) b.witnessLog.shift();
        }
      }
    }
  }

  // Bot Body Reporting: alive non-Impostor walks within 85px of an unreported body after 12s
  if (gameTime > 12) {
    for (const bot of bots) {
      if (!bot.alive || bot.isImpostor) continue;
      const body = bodies.find(
        (b) => !b.reported && Math.hypot(bot.x - b.x, bot.y - b.y) <= 85
      );
      if (body) {
        body.reported = true;
        return { reportedBy: bot, body };
      }
    }
  }

  const aliveImpostors = bots.filter((b) => b.isImpostor && b.alive);

  // AI Impostor Lights Sabotage (triggers every ~26-38s when alive impostors exist)
  let triggeredSabotage = false;
  if (
    !lightsAlreadySabotaged &&
    aliveImpostors.length > 0 &&
    gameTime >= 16 &&
    gameTime - lastSabotageTime >= nextSabotageCooldown
  ) {
    lastSabotageTime = gameTime;
    nextSabotageCooldown = 28 + Math.random() * 12;
    triggeredSabotage = true;
  }

  // Impostor elimination logic (max 5 kills total across 15-player round, never kill human player)
  if (bodies.length >= 5 || gameTime < 15 || gameTime - lastKillTime < nextKillCooldown) {
    return triggeredSabotage ? { sabotageLights: true } : null;
  }

  if (aliveImpostors.length === 0) {
    return triggeredSabotage ? { sabotageLights: true } : null;
  }

  // Shuffle order so all impostors get opportunities to strike
  const candidateImpostors = [...aliveImpostors];
  for (let i = candidateImpostors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidateImpostors[i], candidateImpostors[j]] = [
      candidateImpostors[j],
      candidateImpostors[i],
    ];
  }

  let killer: BotPlayer | null = null;
  let victim: BotPlayer | null = null;
  for (const imp of candidateImpostors) {
    const distToPlayer = Math.hypot(imp.x - playerPos.x, imp.y - playerPos.y);
    if (distToPlayer <= 280) continue;

    const nearbyVictim = bots.find(
      (b) =>
        b.alive &&
        !b.isImpostor &&
        Math.hypot(imp.x - b.x, imp.y - b.y) <= 65
    );
    if (nearbyVictim) {
      killer = imp;
      victim = nearbyVictim;
      break;
    }
  }

  if (!killer || !victim) {
    return triggeredSabotage ? { sabotageLights: true } : null;
  }

  victim.alive = false;
  victim.isMoving = false;

  const bodyRoom = getCurrentRoomName(victim.x, victim.y);
  bodies.push({
    id: `body-${victim.id}-${bodies.length + 1}`,
    name: victim.name,
    color: victim.color,
    x: victim.x,
    y: victim.y,
    room: bodyRoom === "HALLWAY" ? victim.lastSeenRoom : bodyRoom,
    reported: false,
  });

  // Impostor walks away naturally toward next waypoint (no teleport hop)
  killer.waypointIdx = (killer.waypointIdx + 1) % killer.route.length;
  killer.pauseTimer = 0.25;

  lastKillTime = gameTime;
  nextKillCooldown = 22 + Math.random() * 8;
  return triggeredSabotage ? { sabotageLights: true } : null;
}

export function generateMeetingClues(bots: BotPlayer[], bodies: DeadBody[]): string[] {
  const aliveBots = bots.filter((b) => b.alive);
  if (aliveBots.length === 0) return [];

  const impostors = bots.filter((b) => b.isImpostor);
  const aliveImpostors = impostors.filter((b) => b.alive);
  const primaryImpostor = aliveImpostors[0] ?? impostors[0];
  const innocents = aliveBots.filter((b) => !b.isImpostor);
  const messages: string[] = [];
  const usedIds = new Set<string>();

  const getRoomLabel = (bot: BotPlayer) =>
    bot.currentRoom !== "HALLWAY" ? bot.currentRoom : bot.lastSeenRoom;

  const impRoom = primaryImpostor ? getRoomLabel(primaryImpostor) : "CAFETERIA";
  const latestBody = bodies[bodies.length - 1];

  const pickRoleBot = (role: AmongUsRole) =>
    innocents.find((b) => b.role === role && !usedIds.has(b.id));

  const latestSighting = (bot: BotPlayer) =>
    bot.witnessLog.length > 0 ? bot.witnessLog[bot.witnessLog.length - 1] : null;

  const sightingOf = (bot: BotPlayer, targetName: string) => {
    for (let i = bot.witnessLog.length - 1; i >= 0; i--) {
      if (bot.witnessLog[i].targetName === targetName) return bot.witnessLog[i];
    }
    return null;
  };

  const findSightedImpostor = (bot: BotPlayer) => {
    for (const imp of impostors) {
      const s = sightingOf(bot, imp.name);
      if (s) return { imp, sighting: s };
    }
    return null;
  };

  // 1. Tracker / Witness clue in natural friend-group tone
  const tracker = pickRoleBot("Tracker");
  if (tracker && primaryImpostor) {
    usedIds.add(tracker.id);
    const spotted = findSightedImpostor(tracker);
    const recent = latestSighting(tracker);
    if (spotted && latestBody) {
      messages.push(
        `${tracker.name}: bro i literally saw ${spotted.imp.name} near ${spotted.sighting.room} right when ${latestBody.name} got killed in ${latestBody.room} 👀`
      );
    } else if (spotted) {
      messages.push(
        `${tracker.name}: yo ${spotted.imp.name} was acting kinda sus near ${spotted.sighting.room} ngl`
      );
    } else if (recent && latestBody) {
      messages.push(
        `${tracker.name}: i saw ${recent.targetName} in ${recent.room}, and ${primaryImpostor.name} was circling ${impRoom} too`
      );
    } else {
      messages.push(
        `${tracker.name}: wait why was ${primaryImpostor.name} hanging around ${impRoom} alone?`
      );
    }
  }

  // 2. Scientist / Vitals check in casual friend tone
  const scientist = pickRoleBot("Scientist");
  if (scientist) {
    usedIds.add(scientist.id);
    const recent = latestSighting(scientist);
    if (latestBody) {
      const seenNote = recent
        ? ` i passed ${recent.targetName} in ${recent.room} earlier`
        : "";
      messages.push(
        `${scientist.name}: checked vitals in ${getRoomLabel(scientist)}, ${latestBody.name} went down in ${latestBody.room}.${seenNote}`
      );
    } else if (recent) {
      messages.push(
        `${scientist.name}: everyone's alive on vitals rn, saw ${recent.targetName} in ${recent.room}`
      );
    } else {
      messages.push(
        `${scientist.name}: vitals are good so far, keep an eye near ${impRoom} tho`
      );
    }
  }

  // 3. Engineer clue in casual tone
  const engineer = pickRoleBot("Engineer");
  if (engineer && primaryImpostor) {
    usedIds.add(engineer.id);
    const spotted = findSightedImpostor(engineer);
    const recent = latestSighting(engineer);
    if (spotted) {
      messages.push(
        `${engineer.name}: i'm engineer btw, hopped out of ${getRoomLabel(engineer)} vent and saw ${spotted.imp.name} near ${spotted.sighting.room}`
      );
    } else if (recent) {
      messages.push(
        `${engineer.name}: i was in ${getRoomLabel(engineer)} — ${recent.targetName} is chill, saw them doing tasks in ${recent.room}`
      );
    } else {
      messages.push(
        `${engineer.name}: heard footsteps running toward ${impRoom}, watch ${primaryImpostor.name}`
      );
    }
  }

  // 4. Casual Crewmate alibi & observation
  const witnessWithImp = innocents.find(
    (b) => !usedIds.has(b.id) && findSightedImpostor(b) !== null
  );
  const witnessWithAny = innocents.find(
    (b) => !usedIds.has(b.id) && b.witnessLog.length > 0
  );
  const fallbackWitness = witnessWithImp ?? witnessWithAny ?? innocents.find((b) => !usedIds.has(b.id));

  if (fallbackWitness && primaryImpostor) {
    usedIds.add(fallbackWitness.id);
    const spotted = findSightedImpostor(fallbackWitness);
    const recent = latestSighting(fallbackWitness);
    if (spotted) {
      messages.push(
        `${fallbackWitness.name}: i was in ${getRoomLabel(fallbackWitness)} and ${spotted.sighting.targetName} ran right past me near ${spotted.sighting.room}`
      );
    } else if (recent && latestBody) {
      messages.push(
        `${fallbackWitness.name}: rip ${latestBody.name} :( i was in ${getRoomLabel(fallbackWitness)}, saw ${recent.targetName} in ${recent.room}`
      );
    } else if (recent) {
      messages.push(
        `${fallbackWitness.name}: i'm safe, was doing tasks in ${getRoomLabel(fallbackWitness)} with ${recent.targetName} nearby`
      );
    } else {
      messages.push(
        `${fallbackWitness.name}: i was grinding tasks in ${getRoomLabel(fallbackWitness)} the whole time, who's sus?`
      );
    }
  }

  // 5. Impostor natural deflection
  if (aliveImpostors.length > 0) {
    const deflector =
      aliveImpostors[Math.floor(Math.random() * aliveImpostors.length)];
    const impRecent = latestSighting(deflector);
    const safeBot = innocents.find((b) => b.id !== innocents[0]?.id) ?? innocents[0];
    const fakeRoom = safeBot ? getRoomLabel(safeBot) : "CAFETERIA";
    if (impRecent) {
      messages.push(
        `${deflector.name}: bro don't look at me, ask ${impRecent.targetName} i was literally near ${impRecent.room}!`
      );
    } else {
      messages.push(
        `${deflector.name}: yo it's not me!! i was nowhere near ${fakeRoom}, someone else is capping`
      );
    }
  }

  return messages.slice(0, 5);
}
