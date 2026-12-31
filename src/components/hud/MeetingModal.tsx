"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Megaphone,
  MessageSquare,
  Send,
  SkipForward,
  Skull,
  X,
} from "lucide-react";
import { sfx } from "@/lib/sfx";
import { getBrain } from "@/game/characterBrains";

export interface MeetingBot {
  id: string;
  name: string;
  color: string;
  role?: string;
  currentRoom?: string;
  witnessLog?: { targetName: string; room: string; time: number }[];
  alive: boolean;
  isImpostor: boolean;
}

export interface MeetingClue {
  sender: string;
  color: string;
  text: string;
}

export interface MeetingModalProps {
  playerName: string;
  playerColor: string;
  bots: MeetingBot[];
  reason: "emergency" | "body";
  reporterName: string;
  reporterColor?: string;
  clues: MeetingClue[];
  onVoteResult: (ejectedId: string | null, wasImpostor: boolean) => void;
}

interface VoterBadge {
  voterId: string;
  voterName: string;
  color: string;
}

const PLAYER_VOTER_ID = "__player__";
const SKIP_TARGET_ID = "__skip__";
const MEETING_DURATION_SECONDS = 75;
const VOTE_REVEAL_MS = 2200;

function MiniCrewmateIcon({
  color,
  dead = false,
  size = 40,
}: {
  color: string;
  dead?: boolean;
  size?: number;
}) {
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      <svg
        width={size}
        height={Math.round(size * 1.12)}
        viewBox="0 0 100 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={dead ? "opacity-45 grayscale" : ""}
      >
        {/* Backpack */}
        <rect
          x="8"
          y="36"
          width="19"
          height="42"
          rx="8"
          fill={color}
          stroke="#0b0e14"
          strokeWidth="6"
        />
        {/* Body */}
        <path
          d="M25 40 C25 16, 39 8, 55 8 C71 8, 85 16, 85 40 L85 90 C85 98, 78 103, 71 103 C64 103, 60 98, 60 90 L60 85 L49 85 L49 90 C49 98, 44 103, 37 103 C30 103, 25 98, 25 90 Z"
          fill={color}
          stroke="#0b0e14"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Visor */}
        <rect
          x="44"
          y="23"
          width="42"
          height="24"
          rx="11"
          fill="#93e2ff"
          stroke="#0b0e14"
          strokeWidth="5.5"
        />
        <ellipse cx="67" cy="29" rx="8" ry="3" fill="#ffffff" fillOpacity="0.88" />
      </svg>
      {dead && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-label="Dead"
        >
          <X className="h-8 w-8 stroke-[4] text-red-600 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
        </div>
      )}
    </div>
  );
}

const EJECTION_STARS = [
  { left: "5%", top: "14%", size: 2 },
  { left: "15%", top: "38%", size: 3 },
  { left: "24%", top: "72%", size: 2 },
  { left: "34%", top: "22%", size: 2 },
  { left: "46%", top: "82%", size: 3 },
  { left: "55%", top: "16%", size: 2 },
  { left: "64%", top: "58%", size: 2 },
  { left: "76%", top: "28%", size: 3 },
  { left: "84%", top: "79%", size: 2 },
  { left: "92%", top: "42%", size: 2 },
];

export function MeetingModal({
  playerName,
  playerColor,
  bots,
  reason,
  reporterName,
  reporterColor,
  clues,
  onVoteResult,
}: MeetingModalProps) {
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [playerHasVoted, setPlayerHasVoted] = useState(false);
  const [phase, setPhase] = useState<"voting" | "reveal" | "ejection">("voting");
  const [timeLeft, setTimeLeft] = useState<number>(MEETING_DURATION_SECONDS);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [votesByTarget, setVotesByTarget] = useState<Record<string, VoterBadge[]>>({});
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [ejectedTarget, setEjectedTarget] = useState<MeetingBot | null>(null);
  const [typedText, setTypedText] = useState("");
  const [driftActive, setDriftActive] = useState(false);
  const [chatMessages, setChatMessages] = useState<MeetingClue[]>([]);
  const [typingSender, setTypingSender] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const revealTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasCastVoteRef = useRef(false);
  const playerTargetRef = useRef<string | null>(null);
  const hasInitializedChatRef = useRef(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const pendingQueueRef = useRef<MeetingClue[]>([]);
  const queueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pumpQueue = useCallback(() => {
    if (queueTimerRef.current || pendingQueueRef.current.length === 0) return;
    const nextMsg = pendingQueueRef.current[0];
    setTypingSender(nextMsg.sender);

    queueTimerRef.current = setTimeout(() => {
      queueTimerRef.current = null;
      const popped = pendingQueueRef.current.shift();
      setTypingSender(null);
      if (popped) {
        setChatMessages((prev) => [...prev, popped]);
        setUnreadCount((c) => c + 1);
        sfx.playKeyBeep(560, 0.03);
      }
      if (pendingQueueRef.current.length > 0) {
        queueTimerRef.current = setTimeout(() => {
          queueTimerRef.current = null;
          pumpQueue();
        }, 450);
      }
    }, 1150);
  }, []);

  useEffect(() => {
    if (phase !== "voting" || hasInitializedChatRef.current) return;
    hasInitializedChatRef.current = true;

    const firstAlive = bots.find((b) => b.alive && b.name !== reporterName);
    const opener: MeetingClue = firstAlive
      ? {
          sender: firstAlive.name,
          color: firstAlive.color,
          text: reason === "body" ? "wait where was the body??" : "yo why did we call meeting?",
        }
      : {
          sender: reporterName,
          color: reporterColor ?? playerColor,
          text: reason === "body" ? "found a body!" : "guys listen up",
        };

    pendingQueueRef.current = [opener, ...clues];
    pumpQueue();

    return () => {
      if (queueTimerRef.current) {
        clearTimeout(queueTimerRef.current);
        queueTimerRef.current = null;
      }
    };
  }, [clues, bots, reason, reporterName, reporterColor, playerColor, phase, pumpQueue]);

  // Live "I VOTED" trickle from bots while deciding, then staggered wrap-up after player votes
  useEffect(() => {
    if (phase !== "voting") return;
    const aliveIds = bots.filter((b) => b.alive).map((b) => b.id);
    if (aliveIds.length === 0) return;

    const intervalMs = playerHasVoted ? 280 : 2800;
    const timer = setInterval(() => {
      setVotedIds((prev) => {
        const remaining = aliveIds.filter((id) => !prev.has(id));
        if (!playerHasVoted && remaining.length <= 2) return prev;
        if (remaining.length === 0) return prev;
        const pick = remaining[Math.floor(Math.random() * remaining.length)];
        const next = new Set(prev);
        next.add(pick);
        sfx.playVoteClick();
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [phase, bots, playerHasVoted]);

  const aliveImpostorsCount = bots.filter((b) => b.alive && b.isImpostor).length;
  const remainingAfterEject = ejectedTarget?.isImpostor
    ? Math.max(0, aliveImpostorsCount - 1)
    : aliveImpostorsCount;
  const remLabel = `${remainingAfterEject} ${remainingAfterEject === 1 ? "Impostor remains" : "Impostors remain"}`;

  const fullEjectionMessage = ejectedTarget
    ? ejectedTarget.isImpostor
      ? `${ejectedTarget.name} was The Impostor. ${remLabel}.`
      : `${ejectedTarget.name} was not The Impostor. ${remLabel}.`
    : "No one was ejected (Skipped).";

  const castVotesAndReveal = useCallback(
    (playerTargetId: string | null) => {
      if (hasCastVoteRef.current) return;
      hasCastVoteRef.current = true;

      const aliveBots = bots.filter((b) => b.alive);
      const impostorBot = aliveBots.find((b) => b.isImpostor) ?? null;
      const innocentBots = aliveBots.filter((b) => !b.isImpostor);

      const nextVotes: Record<string, VoterBadge[]> = {};
      const addVote = (targetId: string, voter: VoterBadge) => {
        if (!nextVotes[targetId]) nextVotes[targetId] = [];
        nextVotes[targetId].push(voter);
      };

      // Human player vote
      const playerBadge: VoterBadge = {
        voterId: PLAYER_VOTER_ID,
        voterName: playerName,
        color: playerColor,
      };
      addVote(playerTargetId ?? SKIP_TARGET_ID, playerBadge);

      // Simulate INDEPENDENT AI bot votes driven by each character's brain, witnessLog & chat accusations
      const chatTextLower = chatMessages.map((m) => m.text.toLowerCase()).join(" ");
      const mentionCounts = new Map<string, number>();
      for (const b of aliveBots) {
        const regex = new RegExp(`\\b${b.name.toLowerCase()}\\b`, "g");
        const matches = chatTextLower.match(regex);
        mentionCounts.set(b.id, matches ? matches.length : 0);
      }

      // Most-discussed suspect in chat
      let chatSuspect: MeetingBot | null = null;
      let maxMentions = 0;
      for (const b of aliveBots) {
        const c = mentionCounts.get(b.id) ?? 0;
        if (c > maxMentions) {
          maxMentions = c;
          chatSuspect = b;
        }
      }

      const aliveImpostors = aliveBots.filter((b) => b.isImpostor);

      for (const bot of aliveBots) {
        const voterBadge: VoterBadge = {
          voterId: bot.id,
          voterName: bot.name,
          color: bot.color,
        };
        const brain = getBrain(bot.name);

        if (bot.isImpostor) {
          // Impostors never vote for each other; frame an innocent (preferring chat-mentioned innocent)
          const nonImpChatSuspect =
            chatSuspect && !chatSuspect.isImpostor ? chatSuspect : null;
          if (nonImpChatSuspect && Math.random() < 0.7) {
            addVote(nonImpChatSuspect.id, voterBadge);
          } else if (innocentBots.length > 0 && Math.random() < 0.8) {
            const target = innocentBots[Math.floor(Math.random() * innocentBots.length)];
            addVote(target.id, voterBadge);
          } else {
            addVote(SKIP_TARGET_ID, voterBadge);
          }
          continue;
        }

        // Innocent bot votes strictly from its OWN brain + witnessLog + chat discussion (never blindly copying player)
        const witnessedImp = aliveImpostors.find((imp) =>
          bot.witnessLog?.some((w) => w.targetName === imp.name)
        );
        const witnessedAny =
          bot.witnessLog && bot.witnessLog.length > 0
            ? aliveBots.find(
                (other) =>
                  other.id !== bot.id &&
                  other.name === bot.witnessLog![bot.witnessLog!.length - 1].targetName
              )
            : null;

        const roll = Math.random();
        const isBold = brain.playStyle === "rusher" || brain.playStyle === "roamer";
        const skipThreshold = isBold ? 0.22 : 0.45;

        if (witnessedImp && roll < 0.65) {
          addVote(witnessedImp.id, voterBadge);
        } else if (chatSuspect && chatSuspect.id !== bot.id && maxMentions >= 2 && roll < 0.72) {
          addVote(chatSuspect.id, voterBadge);
        } else if (roll < skipThreshold) {
          addVote(SKIP_TARGET_ID, voterBadge);
        } else if (witnessedAny && roll < 0.82) {
          addVote(witnessedAny.id, voterBadge);
        } else {
          const candidates = aliveBots.filter((other) => other.id !== bot.id);
          if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            addVote(pick.id, voterBadge);
          } else {
            addVote(SKIP_TARGET_ID, voterBadge);
          }
        }
      }

      // Tally votes to determine ejection outcome (strict plurality beats skip & ties)
      const skipCount = nextVotes[SKIP_TARGET_ID]?.length ?? 0;
      let topBotId: string | null = null;
      let topVotes = 0;
      let isTie = false;

      for (const bot of aliveBots) {
        const count = nextVotes[bot.id]?.length ?? 0;
        if (count > topVotes) {
          topVotes = count;
          topBotId = bot.id;
          isTie = false;
        } else if (count > 0 && count === topVotes) {
          isTie = true;
        }
      }

      const ejected =
        !isTie && topBotId && topVotes > skipCount
          ? aliveBots.find((b) => b.id === topBotId) ?? null
          : null;

      const allVoterIds = new Set<string>([
        PLAYER_VOTER_ID,
        ...aliveBots.map((b) => b.id),
      ]);

      setVotesByTarget(nextVotes);
      setVotedIds(allVoterIds);
      setEjectedTarget(ejected);
      setSelectedBotId(null);
      setPhase("reveal");

      if (ejected?.isImpostor) {
        sfx.playTaskComplete();
      } else if (ejected) {
        sfx.playError();
      } else {
        sfx.playKeyBeep(480, 0.07);
      }

      revealTimeoutRef.current = setTimeout(() => {
        setPhase("ejection");
      }, VOTE_REVEAL_MS);
    },
    [bots, chatMessages, playerColor, playerName]
  );

  // Cleanup reveal timer on unmount
  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current) {
        clearTimeout(revealTimeoutRef.current);
      }
    };
  }, []);

  // Countdown timer during voting phase
  useEffect(() => {
    if (phase !== "voting") return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          castVotesAndReveal(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, castVotesAndReveal]);

  // Ejection cutscene typewriter + drift animation
  useEffect(() => {
    if (phase !== "ejection") return;

    setTypedText("");
    setDriftActive(false);

    const driftTimer = setTimeout(() => {
      setDriftActive(true);
    }, 60);

    let index = 0;
    const typeInterval = setInterval(() => {
      index += 1;
      setTypedText(fullEjectionMessage.slice(0, index));
      if (index % 3 === 0) {
        sfx.playKeyBeep(540, 0.03);
      }
      if (index >= fullEjectionMessage.length) {
        clearInterval(typeInterval);
      }
    }, 42);

    return () => {
      clearTimeout(driftTimer);
      clearInterval(typeInterval);
    };
  }, [phase, fullEjectionMessage]);

  const handleConfirmVote = (bot: MeetingBot) => {
    if (phase !== "voting" || playerHasVoted || !bot.alive) return;
    sfx.playVoteClick();
    playerTargetRef.current = bot.id;
    setSelectedBotId(null);
    setPlayerHasVoted(true);
    setVotedIds((prev) => new Set(prev).add(PLAYER_VOTER_ID));
  };

  const handleSkipVote = () => {
    if (phase !== "voting" || playerHasVoted) return;
    sfx.playVoteClick();
    playerTargetRef.current = null;
    setSelectedBotId(null);
    setPlayerHasVoted(true);
    setVotedIds((prev) => new Set(prev).add(PLAYER_VOTER_ID));
  };

  // Once player AND every alive bot has locked their individual vote, reveal all ballots
  useEffect(() => {
    if (phase !== "voting" || !playerHasVoted) return;
    const aliveIds = bots.filter((b) => b.alive).map((b) => b.id);
    const allBotsVoted = aliveIds.every((id) => votedIds.has(id));
    if (!allBotsVoted) return;

    const t = setTimeout(() => {
      castVotesAndReveal(playerTargetRef.current);
    }, 450);
    return () => clearTimeout(t);
  }, [phase, playerHasVoted, bots, votedIds, castVotesAndReveal]);

  const handleContinue = () => {
    sfx.playKeyBeep(760, 0.06);
    onVoteResult(
      ejectedTarget ? ejectedTarget.id : null,
      ejectedTarget ? ejectedTarget.isImpostor : false
    );
  };

  const skippedVoters = useMemo(
    () => votesByTarget[SKIP_TARGET_ID] ?? [],
    [votesByTarget]
  );

  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatOpen, isSending]);

  const handleSendChat = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isSending || phase !== "voting") return;

    const playerMessage: MeetingClue = {
      sender: playerName,
      color: playerColor,
      text: trimmed,
    };

    const nextHistory = [...chatMessages, playerMessage];
    setChatMessages(nextHistory);
    setChatInput("");
    setIsSending(true);
    sfx.playKeyBeep(680, 0.04);

    try {
      const res = await fetch("/api/meeting-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          playerName,
          bots: bots.map((b) => ({
            name: b.name,
            color: b.color,
            role: b.role,
            currentRoom: b.currentRoom,
            witnessLog: b.witnessLog,
            alive: b.alive,
            isImpostor: b.isImpostor,
          })),
          clues: nextHistory.map((c) => ({
            sender: c.sender,
            text: c.text,
          })),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { replies?: MeetingClue[] };
        if (Array.isArray(data.replies) && data.replies.length > 0) {
          pendingQueueRef.current.push(...data.replies);
          pumpQueue();
        }
      }
    } catch {
      // Keep player's message in chat even if request fails
    } finally {
      setIsSending(false);
    }
  };

  if (phase === "ejection") {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#03060f] p-6 text-white select-none"
        role="dialog"
        aria-modal="true"
        aria-label="Ejection Cutscene"
      >
        {/* Starry Space Background */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {EJECTION_STARS.map((star, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-white/80"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
              }}
            />
          ))}
        </div>

        {/* Drifting Ejected Crewmate */}
        {ejectedTarget && (
          <div
            className="pointer-events-none relative z-10 mb-8 flex h-32 w-full max-w-3xl items-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="transition-all duration-[3600ms] ease-linear"
              style={{
                transform: driftActive
                  ? "translateX(calc(100vw - 80px)) rotate(540deg)"
                  : "translateX(-120px) rotate(0deg)",
              }}
            >
              <MiniCrewmateIcon color={ejectedTarget.color} size={64} />
            </div>
          </div>
        )}

        {/* Typewriter Outcome Text */}
        <div className="relative z-10 max-w-xl text-center">
          <p className="min-h-[3.5rem] font-display text-2xl font-extrabold tracking-wide text-white au-text-outline sm:text-3xl">
            {typedText}
            <span className="ml-0.5 inline-block h-6 w-2 animate-pulse bg-cyan-300 align-middle" />
          </p>

          <button
            type="button"
            onClick={handleContinue}
            className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl border-[3px] border-[#0b0e14] bg-[#38e8ff] px-8 py-3 font-display text-base font-black tracking-wider text-[#06131f] shadow-[0_5px_0_#0b5e73] transition hover:bg-[#62efff] active:translate-y-0.5"
          >
            CONTINUE
          </button>
        </div>
      </div>
    );
  }

  const isReporterPlayer = reporterName === playerName;
  const tabletBezelBg = playerColor === "#ec4899" ? "#f4a6c8" : playerColor;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meeting-modal-title"
    >
      {/* Classic Among Us Colored Tablet Bezel with Left Pill Button */}
      <div
        className="relative flex max-h-[94dvh] w-full max-w-5xl items-stretch rounded-[24px] border-[4px] border-[#0b0e14] py-2 pl-7 pr-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.88),inset_0_3px_0_rgba(255,255,255,0.45)] sm:rounded-[32px] sm:border-[5px] sm:py-4 sm:pl-12 sm:pr-5"
        style={{ backgroundColor: tabletBezelBg }}
      >
        {/* Left Pill Home Button */}
        <div
          className="absolute left-1.5 top-1/2 h-12 w-3 -translate-y-1/2 rounded-full border-[2.5px] border-[#0b0e14] bg-white/45 shadow-inner sm:left-3.5 sm:h-20 sm:w-5 sm:border-[3px]"
          aria-hidden="true"
        />

        {/* Inner Dark Slate Screen */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border-[3px] border-[#0b0e14] bg-gradient-to-b from-[#69737d] to-[#525b65] px-2.5 py-2 sm:rounded-2xl sm:border-[4px] sm:px-5 sm:py-4">
          {/* Top Status & Header Bar */}
          <div className="relative z-10 mb-3 flex items-center justify-between gap-2">
            {/* Signal Bars */}
            <div className="flex items-end gap-1" aria-hidden="true">
              <span className="h-2 w-1.5 rounded-xs bg-[#8e98a2]" />
              <span className="h-3 w-1.5 rounded-xs bg-[#8e98a2]" />
              <span className="h-4 w-1.5 rounded-xs bg-[#8e98a2]" />
              <span className="h-5 w-1.5 rounded-xs bg-[#8e98a2]/45" />
            </div>

            {/* Center Title */}
            <div className="text-center">
              <h2
                id="meeting-modal-title"
                className="font-display text-xl font-black tracking-wide text-white au-text-outline sm:text-3xl"
              >
                Who Is The Impostor?
              </h2>
              <p className="font-mono text-[10px] font-bold text-slate-200/90 sm:text-xs">
                {reason === "body" ? "Dead Body Reported" : "Emergency Meeting"} •{" "}
                {reporterName}
              </p>
            </div>

            {/* Right: Chat Bubble Button + Battery */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.playKeyBeep(620, 0.04);
                  setChatOpen((prev) => !prev);
                  setUnreadCount(0);
                }}
                aria-label="Toggle Crewmate Chat"
                className="relative flex h-10 w-11 items-center justify-center rounded-xl border-[3px] border-[#0b0e14] bg-[#e2e8f0] text-[#0b0e14] shadow-[0_3px_0_#334155] transition hover:bg-white active:translate-y-0.5"
              >
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
                {unreadCount > 0 && !chatOpen && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#0b0e14] bg-red-500 px-1 font-mono text-[10px] font-black text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Battery Icon */}
              <div
                className="hidden items-center sm:flex"
                aria-hidden="true"
              >
                <div className="flex h-6 w-10 items-center rounded-md border-[2.5px] border-[#8e98a2] p-0.5">
                  <div className="h-full w-3/4 rounded-xs bg-[#8e98a2]" />
                </div>
                <div className="h-3 w-1 rounded-r-xs bg-[#8e98a2]" />
              </div>
            </div>
          </div>

          {/* 3-Column Nameplate Grid */}
          <div className="relative z-10 grid min-h-0 flex-1 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 sm:gap-2.5">
            {/* Human Player Card (YOU) */}
            <div className="relative flex min-h-[48px] flex-col justify-center rounded-xl border-[2.5px] border-[#0b0e14] bg-[#f4f6f8] px-2 py-1 shadow-[0_2px_0_#334155] sm:min-h-[68px] sm:border-[3px] sm:px-3 sm:py-1.5 sm:shadow-[0_3px_0_#334155]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative shrink-0">
                    <MiniCrewmateIcon color={playerColor} size={38} />
                    <span className="absolute -left-1 -top-1 rounded-full border border-[#0b0e14] bg-slate-800 px-1 font-mono text-[8px] font-black text-white">
                      Lv99
                    </span>
                    {votedIds.has(PLAYER_VOTER_ID) && (
                      <span
                        className="absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0b0e14] bg-red-600 text-[9px] font-black text-white shadow"
                        title="Voted"
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-display text-sm font-black text-[#0b0e14] sm:text-base">
                        {playerName}
                      </span>
                      <span className="rounded border border-[#0b0e14] bg-cyan-300 px-1 font-mono text-[9px] font-black text-[#0b0e14]">
                        YOU
                      </span>
                    </div>
                  </div>
                </div>

                {isReporterPlayer && (
                  <Megaphone
                    className="h-5 w-5 shrink-0 text-slate-700"
                    aria-label="Reporter"
                  />
                )}
              </div>

              {phase === "reveal" &&
                (votesByTarget[PLAYER_VOTER_ID]?.length ?? 0) > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-1 border-t border-slate-300 pt-1">
                    {votesByTarget[PLAYER_VOTER_ID].map((voter) => (
                      <span
                        key={voter.voterId}
                        title={`Voted by ${voter.voterName}`}
                        className="inline-flex"
                      >
                        <MiniCrewmateIcon color={voter.color} size={18} />
                      </span>
                    ))}
                  </div>
                )}
            </div>

            {/* Bot Nameplates */}
            {bots.map((bot, botIdx) => {
              const isSelected = selectedBotId === bot.id && phase === "voting";
              const isDead = !bot.alive;
              const isReporter = bot.name === reporterName;
              const hasVoted = votedIds.has(bot.id);
              const votesForBot = votesByTarget[bot.id] ?? [];
              const lvNum = ((botIdx * 7 + bot.name.length * 3) % 45) + 1;

              return (
                <div
                  key={bot.id}
                  className={`relative flex min-h-[48px] flex-col justify-center rounded-xl border-[2.5px] px-2 py-1 transition sm:min-h-[68px] sm:border-[3px] sm:px-3 sm:py-1.5 ${
                    isDead
                      ? "border-[#0b0e14] bg-[#8c959e]/80 opacity-80"
                      : isSelected
                        ? "border-[#facc15] bg-[#f8fafc] ring-2 ring-[#facc15] shadow-[0_3px_0_#ca8a04]"
                        : "border-[#0b0e14] bg-[#f4f6f8] shadow-[0_3px_0_#334155] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isDead || phase !== "voting" || playerHasVoted}
                      onClick={() => {
                        sfx.playKeyBeep(660, 0.05);
                        setSelectedBotId(isSelected ? null : bot.id);
                      }}
                      className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-not-allowed"
                    >
                      <div className="relative shrink-0">
                        <MiniCrewmateIcon
                          color={bot.color}
                          dead={isDead}
                          size={38}
                        />
                        {!isDead && (
                          <span className="absolute -left-1 -top-1 rounded-full border border-[#0b0e14] bg-slate-800 px-1 font-mono text-[8px] font-black text-white">
                            Lv{lvNum}
                          </span>
                        )}
                        {hasVoted && !isDead && (
                          <span
                            className="absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0b0e14] bg-red-600 text-[9px] font-black text-white shadow"
                            title="Voted"
                          >
                            ✓
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate font-display text-sm font-black sm:text-base ${
                            isDead ? "text-slate-800/75" : "text-[#0b0e14]"
                          }`}
                        >
                          {bot.name}
                        </p>
                        {phase === "reveal" && !isDead && (
                          <p className="font-mono text-[10px] font-bold text-slate-600">
                            {votesForBot.length} vote
                            {votesForBot.length === 1 ? "" : "s"}
                          </p>
                        )}
                      </div>
                    </button>

                    {isReporter && !isSelected && (
                      <Megaphone
                        className="h-5 w-5 shrink-0 text-slate-700"
                        aria-label="Reporter"
                      />
                    )}

                    {/* Confirm / Cancel Buttons when Selected */}
                    {isSelected && !isDead && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmVote(bot)}
                          aria-label={`Confirm vote for ${bot.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-[2.5px] border-[#0b0e14] bg-[#22c55e] text-[#052e16] shadow-[0_2px_0_#15803d] transition hover:bg-[#4ade80] active:translate-y-0.5"
                        >
                          <Check className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playKeyBeep(420, 0.04);
                            setSelectedBotId(null);
                          }}
                          aria-label={`Cancel vote for ${bot.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-[2.5px] border-[#0b0e14] bg-[#ef4444] text-white shadow-[0_2px_0_#991b1b] transition hover:bg-red-400 active:translate-y-0.5"
                        >
                          <X className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Vote Reveal Badges */}
                  {phase === "reveal" && votesForBot.length > 0 && (
                    <div className="mt-1 flex flex-wrap items-center gap-1 border-t border-slate-300 pt-1">
                      {votesForBot.map((voter) => (
                        <span
                          key={voter.voterId}
                          title={`Voted by ${voter.voterName}`}
                          className="inline-flex"
                        >
                          <MiniCrewmateIcon color={voter.color} size={18} />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Bar: Skip Vote + Voting Ends In Timer */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-black/20 pt-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={phase !== "voting" || playerHasVoted}
                onClick={handleSkipVote}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-[3px] border-[#0b0e14] bg-[#e2e8f0] px-4 py-1.5 font-display text-sm font-black tracking-wide text-[#0b0e14] shadow-[0_3px_0_#334155] transition hover:bg-white active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
                {playerHasVoted ? "Vote Locked" : "Skip Vote"}
              </button>

              {phase === "reveal" && skippedVoters.length > 0 && (
                <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#0b0e14] bg-[#e2e8f0] px-2.5 py-1">
                  <span className="font-mono text-[10px] font-black text-[#0b0e14]">
                    SKIPPED:
                  </span>
                  {skippedVoters.map((voter) => (
                    <MiniCrewmateIcon
                      key={voter.voterId}
                      color={voter.color}
                      size={18}
                    />
                  ))}
                </div>
              )}
            </div>

            <div
              className={`font-display text-base font-black tracking-wide au-text-outline sm:text-lg ${
                timeLeft <= 10 && phase === "voting"
                  ? "animate-pulse text-red-400"
                  : "text-white"
              }`}
              aria-live="polite"
            >
              {phase === "reveal" ? "Votes Tallied!" : `Voting Ends In: ${timeLeft}s`}
            </div>
          </div>

          {/* Toggleable Among Us Chat Overlay */}
          {chatOpen && (
            <div className="absolute inset-3 z-30 flex flex-col rounded-2xl border-[4px] border-[#0b0e14] bg-[#cbd5e1] p-3 shadow-2xl sm:inset-5 sm:p-4">
              <div className="mb-2.5 flex items-center justify-between border-b-2 border-slate-400 pb-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-[#0b0e14]" aria-hidden="true" />
                  <h3 className="font-display text-base font-black text-[#0b0e14]">
                    Crewmate Chat
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close Chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#0b0e14] bg-red-500 text-white hover:bg-red-400"
                >
                  <X className="h-4 w-4 stroke-[3]" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
                {chatMessages.length === 0 && !typingSender ? (
                  <p className="py-8 text-center font-mono text-xs font-bold text-slate-600">
                    Waiting for crewmates...
                  </p>
                ) : (
                  chatMessages.map((clue, idx) => (
                    <div
                      key={`${clue.sender}-${idx}`}
                      className="flex items-start gap-2.5 rounded-xl border-[2.5px] border-[#0b0e14] bg-white p-2.5 shadow-sm"
                    >
                      <MiniCrewmateIcon color={clue.color} size={30} />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-xs font-black text-[#0b0e14]">
                          {clue.sender}
                        </p>
                        <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-800">
                          {clue.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {(typingSender || isSending) && (
                  <p className="px-1 font-mono text-[11px] font-bold italic text-slate-700">
                    {typingSender
                      ? `${typingSender} is typing...`
                      : "Crewmates are thinking..."}
                  </p>
                )}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={handleSendChat}
                className="mt-2.5 flex items-center gap-2 border-t-2 border-slate-400 pt-2.5"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message..."
                  disabled={isSending || phase !== "voting"}
                  maxLength={200}
                  aria-label="Ask the crew"
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border-[2.5px] border-[#0b0e14] bg-white px-3 py-2 font-mono text-xs font-bold text-[#0b0e14] placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={
                    isSending || phase !== "voting" || !chatInput.trim()
                  }
                  aria-label="Send message"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border-[2.5px] border-[#0b0e14] bg-[#22c55e] px-4 font-display text-xs font-black tracking-wide text-[#052e16] shadow-[0_2px_0_#15803d] transition hover:bg-[#4ade80] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
