"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MISSION_CONFIG, TaskId } from "@/config/missionConfig";
import { StationDef, SPAWN_POINT } from "@/game/skeldMap";
import {
  BotPlayer,
  DeadBody,
  createInitialBots,
  generateMeetingClues,
  updateBots,
} from "@/game/botEngine";
import { sfx } from "@/lib/sfx";
import { Skeld2DCanvas } from "@/components/game2d/Skeld2DCanvas";
import { VirtualJoystick } from "@/components/game2d/VirtualJoystick";
import { KeypadLock } from "@/components/hud/KeypadLock";
import { ShhhIntro } from "@/components/hud/ShhhIntro";
import { RoleReveal } from "@/components/hud/RoleReveal";
import { GameHUD } from "@/components/hud/GameHUD";
import { CardSwipeTask } from "@/components/hud/CardSwipeTask";
import { MedBayTask } from "@/components/hud/MedBayTask";
import { MemoriesTask } from "@/components/hud/MemoriesTask";
import { WiringTask } from "@/components/hud/WiringTask";
import { ChartCourseTask } from "@/components/hud/ChartCourseTask";
import { FuelTask } from "@/components/hud/FuelTask";
import { VitalsModal } from "@/components/hud/VitalsModal";
import { MeetingSplash } from "@/components/hud/MeetingSplash";
import { MeetingModal } from "@/components/hud/MeetingModal";
import { VictoryFinale } from "@/components/hud/VictoryFinale";
import { SkeldMapModal } from "@/components/hud/SkeldMapModal";
import { KillCutscene } from "@/components/hud/KillCutscene";
import { DropshipLobby } from "@/components/hud/DropshipLobby";
import { LandscapeGuard } from "@/components/hud/LandscapeGuard";

const PLAYER_ROLES = ["IMPOSTOR", "CREWMATE", "SCIENTIST", "ENGINEER", "TRACKER"] as const;

export default function HomePage() {
  const [unlocked, setUnlocked] = useState(false);
  const [lobbyDone, setLobbyDone] = useState(false);
  const [shhhDone, setShhhDone] = useState(false);
  const [roleRevealed, setRoleRevealed] = useState(false);
  const [playerRole, setPlayerRole] = useState<string>("IMPOSTOR");
  const [suitColor, setSuitColor] = useState(MISSION_CONFIG.defaultSuitHex);
  const [soundOn, setSoundOn] = useState(true);
  const [activeTask, setActiveTask] = useState<TaskId | null>(null);
  const [completedTasks, setCompletedTasks] = useState<TaskId[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [showFinale, setShowFinale] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showVitals, setShowVitals] = useState(false);
  const [trackPingText, setTrackPingText] = useState<string | null>(null);
  const [meetingSplash, setMeetingSplash] = useState<{
    reason: "emergency" | "body";
    reporterName: string;
    reporterColor: string;
    victimName?: string;
    victimColor?: string;
    clues: { sender: string; color: string; text: string }[];
  } | null>(null);
  const [meetingState, setMeetingState] = useState<{
    reason: "emergency" | "body";
    reporterName: string;
    reporterColor: string;
    clues: { sender: string; color: string; text: string }[];
  } | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [currentRoom, setCurrentRoom] = useState("CAFETERIA");
  const [nearStation, setNearStation] = useState<StationDef | null>(null);
  const [nearBody, setNearBody] = useState<DeadBody | null>(null);
  const [nearBot, setNearBot] = useState<BotPlayer | null>(null);
  const [nearVentIdx, setNearVentIdx] = useState<number | null>(null);
  const [killCooldown, setKillCooldown] = useState(0);
  const [lightsSabotaged, setLightsSabotaged] = useState(false);
  const [sabotageCooldown, setSabotageCooldown] = useState(0);
  const [showDebugImpostors, setShowDebugImpostors] = useState(false);
  const [joystickInput, setJoystickInput] = useState({ x: 0, y: 0 });
  const [impostorEjected, setImpostorEjected] = useState(false);
  const [killCutscene, setKillCutscene] = useState<{
    killerColor: string;
    victimColor: string;
    victimName: string;
  } | null>(null);

  const botsRef = useRef<BotPlayer[]>([]);
  const bodiesRef = useRef<DeadBody[]>([]);
  const playerPosRef = useRef<{ x: number; y: number }>({ ...SPAWN_POINT });
  const ventHopTriggerRef = useRef<(() => void) | null>(null);
  const gameTimeRef = useRef(0);
  const lightsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerLightsSabotage = useCallback(() => {
    sfx.playEmergencyAlarm();
    setLightsSabotaged(true);
    if (lightsTimerRef.current) clearTimeout(lightsTimerRef.current);
    lightsTimerRef.current = setTimeout(() => {
      lightsTimerRef.current = null;
      setLightsSabotaged(false);
    }, 14000);
  }, []);

  useEffect(() => {
    const pickedRole = PLAYER_ROLES[Math.floor(Math.random() * PLAYER_ROLES.length)];
    setPlayerRole(pickedRole);
    botsRef.current = createInitialBots(pickedRole === "IMPOSTOR" ? 2 : 3);
  }, []);

  useEffect(() => {
    if (killCooldown <= 0 && sabotageCooldown <= 0) return;
    const id = setInterval(() => {
      setKillCooldown((prev) => Math.max(0, prev - 1));
      setSabotageCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [killCooldown, sabotageCooldown]);

  const handleSabotage = useCallback(() => {
    if (playerRole !== "IMPOSTOR" || lightsSabotaged || sabotageCooldown > 0) return;
    triggerLightsSabotage();
    setSabotageCooldown(22);
  }, [playerRole, lightsSabotaged, sabotageCooldown, triggerLightsSabotage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === "i") {
        setShowDebugImpostors((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    sfx.enabled = next;
    setSoundOn(next);
  };

  const completeTask = useCallback((task: TaskId) => {
    setCompletedTasks((prev) => {
      if (prev.includes(task)) return prev;
      const next = [...prev, task];
      if (next.length === 6) {
        setTimeout(() => {
          sfx.playVictory();
          setActiveTask(null);
          setShowFinale(true);
        }, 700);
      }
      return next;
    });
  }, []);

  const openMeeting = useCallback(
    (
      reason: "emergency" | "body",
      victim?: DeadBody | null,
      reporter?: { name: string; color: string }
    ) => {
      const rawClues = generateMeetingClues(botsRef.current, bodiesRef.current);
      const clues = rawClues.map((line) => {
        const colonIdx = line.indexOf(":");
        const sender = colonIdx > 0 ? line.slice(0, colonIdx).trim() : "Crewmate";
        const text = colonIdx > 0 ? line.slice(colonIdx + 1).trim() : line;
        const bot = botsRef.current.find(
          (b) => b.name.toLowerCase() === sender.toLowerCase()
        );
        return { sender, color: bot?.color ?? "#38e8ff", text };
      });
      bodiesRef.current.forEach((b) => {
        b.reported = true;
      });
      setNearBody(null);
      setActiveTask(null);
      if (lightsTimerRef.current) {
        clearTimeout(lightsTimerRef.current);
        lightsTimerRef.current = null;
      }
      setLightsSabotaged(false);
      setMeetingSplash({
        reason,
        reporterName: reporter?.name ?? MISSION_CONFIG.crewmateName,
        reporterColor: reporter?.color ?? suitColor,
        victimName: victim?.name,
        victimColor: victim?.color,
        clues,
      });
    },
    [suitColor]
  );

  const handleUseStation = useCallback(
    (station: StationDef) => {
      if (station.id === "emergency") {
        openMeeting("emergency");
      } else {
        sfx.playKeyBeep(640);
        setShowFinale(false);
        setActiveTask(station.id);
      }
    },
    [openMeeting]
  );

  const handleUpdateBots = useCallback(
    (dt: number, px: number, py: number) => {
      gameTimeRef.current += dt;
      const tick = updateBots(
        botsRef.current,
        bodiesRef.current,
        dt,
        { x: px, y: py },
        gameTimeRef.current,
        lightsSabotaged
      );
      if (tick?.sabotageLights && !lightsSabotaged) {
        triggerLightsSabotage();
      }
      if (tick?.reportedBy && tick?.body) {
        openMeeting("body", tick.body, {
          name: tick.reportedBy.name,
          color: tick.reportedBy.color,
        });
      }
    },
    [lightsSabotaged, openMeeting, triggerLightsSabotage]
  );

  const handleVoteResult = (ejectedId: string | null) => {
    if (ejectedId) {
      const target = botsRef.current.find((b) => b.id === ejectedId);
      if (target) target.alive = false;
    }
    setMeetingState(null);
    const remainingImpostors = botsRef.current.filter((b) => b.alive && b.isImpostor).length;
    if (remainingImpostors === 0) {
      setImpostorEjected(true);
      sfx.playVictory();
      setShowFinale(true);
    }
  };

  const handleKillBot = useCallback(() => {
    if (playerRole !== "IMPOSTOR" || !nearBot || !nearBot.alive || killCooldown > 0 || killCutscene) return;
    const victimColor = nearBot.color;
    const victimName = nearBot.name;
    nearBot.alive = false;
    bodiesRef.current.push({
      id: `body-${nearBot.id}-${Date.now()}`,
      name: nearBot.name,
      color: nearBot.color,
      x: nearBot.x,
      y: nearBot.y,
      room: nearBot.currentRoom !== "HALLWAY" ? nearBot.currentRoom : nearBot.lastSeenRoom,
      reported: false,
    });
    sfx.playKill();
    setKillCutscene({
      killerColor: suitColor,
      victimColor,
      victimName,
    });
    setNearBot(null);
    setKillCooldown(8);

    const aliveBotsCount = botsRef.current.filter((b) => b.alive).length;
    if (aliveBotsCount <= 2) {
      setImpostorEjected(true);
      setTimeout(() => {
        sfx.playVictory();
        setShowFinale(true);
      }, 1450);
    }
  }, [playerRole, nearBot, killCooldown, killCutscene, suitColor]);

  const handleVentHop = useCallback(() => {
    if (playerRole !== "IMPOSTOR" && playerRole !== "ENGINEER") return;
    sfx.playVent();
    ventHopTriggerRef.current?.();
  }, [playerRole]);

  const handleUseAbility = () => {
    sfx.playKeyBeep(700);
    if (playerRole === "SCIENTIST") {
      setShowVitals(true);
    } else if (playerRole === "TRACKER") {
      const aliveBots = botsRef.current.filter((b) => b.alive);
      if (aliveBots.length > 0) {
        const picked = aliveBots[Math.floor(Math.random() * aliveBots.length)];
        setTrackPingText(`TRACKER PING: ${picked.name} is in ${picked.currentRoom}`);
        setTimeout(() => setTrackPingText(null), 4000);
      }
    }
  };

  const handleCloseTask = () => {
    setIsScanning(false);
    setActiveTask(null);
  };

  const handleReplay = () => {
    const pickedRole = PLAYER_ROLES[Math.floor(Math.random() * PLAYER_ROLES.length)];
    setPlayerRole(pickedRole);
    botsRef.current = createInitialBots(pickedRole === "IMPOSTOR" ? 2 : 3);
    bodiesRef.current = [];
    gameTimeRef.current = 0;
    setCompletedTasks([]);
    setImpostorEjected(false);
    setActiveTask(null);
    setIsScanning(false);
    setShowFinale(false);
    setShowVitals(false);
    setTrackPingText(null);
    setKillCooldown(0);
    setNearBot(null);
    setNearVentIdx(null);
    setMeetingSplash(null);
    setMeetingState(null);
    setLobbyDone(false);
    setShhhDone(false);
    setRoleRevealed(false);
  };

  const allDone = completedTasks.length === 6 || impostorEjected;
  const isModalOpen =
    !unlocked ||
    !lobbyDone ||
    !shhhDone ||
    !roleRevealed ||
    activeTask !== null ||
    showFinale ||
    showMap ||
    showVitals ||
    meetingSplash !== null ||
    meetingState !== null;

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#040711]">
      <LandscapeGuard />
      {/* Authentic 2.5D Walkable The Skeld Game Canvas */}
      <Skeld2DCanvas
        suitColor={suitColor}
        completedTasks={completedTasks}
        isScanning={isScanning}
        celebrate={allDone}
        reducedMotion={reducedMotion}
        joystickInput={joystickInput}
        isModalOpen={isModalOpen}
        botsRef={botsRef}
        bodiesRef={bodiesRef}
        onUpdateBots={handleUpdateBots}
        onNearBodyChange={setNearBody}
        onNearBotChange={setNearBot}
        onNearVentChange={setNearVentIdx}
        ventHopTriggerRef={ventHopTriggerRef}
        onKillKey={handleKillBot}
        playerPosRef={playerPosRef}
        lightsSabotaged={lightsSabotaged}
        isImpostorPlayer={playerRole === "IMPOSTOR"}
        onNearStationChange={setNearStation}
        onRoomChange={setCurrentRoom}
        onUseStation={handleUseStation}
      />

      {/* Airlock Keypad Lock */}
      {!unlocked && <KeypadLock onUnlock={() => setUnlocked(true)} />}

      {/* Spaceship Dropship Lobby (7s countdown) */}
      {unlocked && !lobbyDone && (
        <DropshipLobby
          playerName={MISSION_CONFIG.crewmateName}
          playerColor={suitColor}
          impostorCount={playerRole === "IMPOSTOR" ? 2 : 3}
          bots={botsRef.current.map((b) => ({ name: b.name, color: b.color }))}
          onComplete={() => setLobbyDone(true)}
        />
      )}

      {/* Iconic Among Us "Shhh!" Intro Screen */}
      {unlocked && lobbyDone && !shhhDone && (
        <ShhhIntro onComplete={() => setShhhDone(true)} />
      )}

      {/* Iconic Among Us Role Reveal Lineup Screen */}
      {unlocked && lobbyDone && shhhDone && !roleRevealed && (
        <RoleReveal
          playerName={MISSION_CONFIG.crewmateName}
          playerColor={suitColor}
          playerRole={playerRole}
          bots={botsRef.current.map((b) => ({ name: b.name, color: b.color }))}
          onStart={() => setRoleRevealed(true)}
        />
      )}

      {/* Main Game HUD + Virtual Joystick */}
      {killCutscene && (
        <KillCutscene
          killerColor={killCutscene.killerColor}
          victimColor={killCutscene.victimColor}
          victimName={killCutscene.victimName}
          reducedMotion={reducedMotion}
          onComplete={() => setKillCutscene(null)}
        />
      )}

      {unlocked && shhhDone && roleRevealed && (
        <>
          <GameHUD
            playerRole={playerRole}
            completedTasks={completedTasks}
            activeTask={activeTask}
            suitColor={suitColor}
            soundOn={soundOn}
            showFinale={showFinale}
            currentRoom={currentRoom}
            nearStation={nearStation}
            hasNearBody={nearBody !== null}
            nearBot={nearBot !== null}
            killCooldown={killCooldown}
            nearVent={nearVentIdx !== null}
            lightsSabotaged={lightsSabotaged}
            sabotageCooldown={sabotageCooldown}
            trackPingText={trackPingText}
            onChangeSuitColor={(hex) => {
              sfx.playKeyBeep(760);
              setSuitColor(hex);
            }}
            onToggleSound={handleToggleSound}
            onOpenFinale={() => {
              sfx.playVictory();
              setShowFinale(true);
            }}
            onOpenMap={() => {
              sfx.playKeyBeep(580);
              setShowMap(true);
            }}
            onUseStation={handleUseStation}
            onReportBody={() => openMeeting("body", nearBody)}
            onUseAbility={handleUseAbility}
            onKill={handleKillBot}
            onVent={handleVentHop}
            onSabotage={handleSabotage}
          />
          {!isModalOpen && <VirtualJoystick onChange={setJoystickInput} />}
        </>
      )}

      {/* Interactive Task Modals */}
      {unlocked && shhhDone && roleRevealed && activeTask === "admin" && (
        <CardSwipeTask
          isCompleted={completedTasks.includes("admin")}
          onComplete={() => completeTask("admin")}
          onClose={handleCloseTask}
        />
      )}

      {unlocked && shhhDone && roleRevealed && activeTask === "medbay" && (
        <MedBayTask
          isCompleted={completedTasks.includes("medbay")}
          onStartScan={() => setIsScanning(true)}
          onComplete={() => {
            setIsScanning(false);
            completeTask("medbay");
          }}
          onClose={handleCloseTask}
        />
      )}

      {unlocked && shhhDone && roleRevealed && activeTask === "memories" && (
        <MemoriesTask
          isCompleted={completedTasks.includes("memories")}
          onComplete={() => completeTask("memories")}
          onClose={handleCloseTask}
        />
      )}

      {unlocked && shhhDone && roleRevealed && activeTask === "wiring" && (
        <WiringTask
          isCompleted={completedTasks.includes("wiring")}
          onComplete={() => completeTask("wiring")}
          onClose={handleCloseTask}
        />
      )}

      {unlocked && shhhDone && roleRevealed && activeTask === "navigation" && (
        <ChartCourseTask
          isCompleted={completedTasks.includes("navigation")}
          onComplete={() => completeTask("navigation")}
          onClose={handleCloseTask}
        />
      )}

      {unlocked && shhhDone && roleRevealed && activeTask === "storage" && (
        <FuelTask
          isCompleted={completedTasks.includes("storage")}
          onComplete={() => completeTask("storage")}
          onClose={handleCloseTask}
        />
      )}

      {/* Scientist Vitals Tablet */}
      {unlocked && shhhDone && roleRevealed && showVitals && (
        <VitalsModal
          playerName={MISSION_CONFIG.crewmateName}
          playerColor={suitColor}
          bots={botsRef.current.map((b) => ({
            id: b.id,
            name: b.name,
            color: b.color,
            alive: b.alive,
          }))}
          onClose={() => setShowVitals(false)}
        />
      )}

      {/* Dramatic "EMERGENCY MEETING!" / "DEAD BODY REPORTED!" Splash */}
      {unlocked && shhhDone && roleRevealed && meetingSplash && (
        <MeetingSplash
          reason={meetingSplash.reason}
          reporterName={meetingSplash.reporterName}
          reporterColor={meetingSplash.reporterColor}
          victimName={meetingSplash.victimName}
          victimColor={meetingSplash.victimColor}
          onComplete={() => {
            const next = {
              reason: meetingSplash.reason,
              reporterName: meetingSplash.reporterName,
              reporterColor: meetingSplash.reporterColor,
              clues: meetingSplash.clues,
            };
            setMeetingSplash(null);
            setMeetingState(next);
          }}
        />
      )}

      {/* Exact Among Us Voting Tablet + Ejection Cutscene */}
      {unlocked && shhhDone && roleRevealed && meetingState && (
        <MeetingModal
          playerName={MISSION_CONFIG.crewmateName}
          playerColor={suitColor}
          reporterColor={meetingState.reporterColor}
          bots={botsRef.current.map((b) => ({
            id: b.id,
            name: b.name,
            color: b.color,
            role: b.role,
            currentRoom: b.currentRoom !== "HALLWAY" ? b.currentRoom : b.lastSeenRoom,
            witnessLog: b.witnessLog,
            alive: b.alive,
            isImpostor: b.isImpostor,
          }))}
          reason={meetingState.reason}
          reporterName={meetingState.reporterName}
          clues={meetingState.clues}
          onVoteResult={handleVoteResult}
        />
      )}

      {/* Final Victory & Wishes Modal */}
      {unlocked && shhhDone && roleRevealed && showFinale && (
        <VictoryFinale
          onExploreScene={() => setShowFinale(false)}
          onReplay={handleReplay}
        />
      )}

      {/* Skeld Blueprint Mini-Map */}
      {unlocked && shhhDone && roleRevealed && showMap && (
        <SkeldMapModal
          completedTasks={completedTasks}
          playerPos={playerPosRef.current}
          playerColor={suitColor}
          onSelectTask={() => setShowMap(false)}
          onClose={() => setShowMap(false)}
        />
      )}

      {/* Secret Testing Debug Pill (Shift + I) */}
      {showDebugImpostors && (
        <div className="pointer-events-none fixed left-1/2 top-2 z-50 -translate-x-1/2 rounded-full border-2 border-red-500 bg-black/85 px-4 py-1 font-mono text-xs font-bold text-red-400 shadow-lg">
          DEBUG IMPOSTORS:{" "}
          {[
            ...(playerRole === "IMPOSTOR" ? [MISSION_CONFIG.crewmateName] : []),
            ...botsRef.current.filter((b) => b.isImpostor).map((b) => `${b.name}${b.alive ? "" : " (DEAD)"}`),
          ].join(", ")}
        </div>
      )}
    </main>
  );
}
