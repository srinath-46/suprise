import { NextResponse } from "next/server";
import { getBrain } from "@/game/characterBrains";

interface WitnessEntry {
  targetName: string;
  room: string;
  time?: number;
}

interface BotInput {
  name: string;
  color: string;
  role?: string;
  currentRoom?: string;
  witnessLog?: WitnessEntry[];
  alive: boolean;
  isImpostor: boolean;
}

interface ClueInput {
  sender: string;
  text: string;
}

interface MeetingChatRequest {
  message: string;
  playerName: string;
  bots: BotInput[];
  clues: ClueInput[];
}

interface ChatReply {
  sender: string;
  color: string;
  text: string;
}

interface RawGeminiReply {
  sender?: unknown;
  text?: unknown;
}

const FALLBACK_ROOMS = [
  "CAFETERIA",
  "ELECTRICAL",
  "MEDBAY",
  "ADMIN",
  "SECURITY",
  "STORAGE",
  "NAVIGATION",
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRealRoom(bot: BotInput): string {
  if (bot.currentRoom && bot.currentRoom !== "HALLWAY") {
    return bot.currentRoom;
  }
  if (bot.witnessLog && bot.witnessLog.length > 0) {
    return bot.witnessLog[bot.witnessLog.length - 1].room;
  }
  return pickRandom(FALLBACK_ROOMS);
}

function getSightingOf(bot: BotInput, targetName: string): WitnessEntry | null {
  if (!bot.witnessLog) return null;
  for (let i = bot.witnessLog.length - 1; i >= 0; i -= 1) {
    if (bot.witnessLog[i].targetName.toLowerCase() === targetName.toLowerCase()) {
      return bot.witnessLog[i];
    }
  }
  return null;
}

function buildLocalReplies(
  message: string,
  playerName: string,
  aliveBots: BotInput[],
  clues: ClueInput[]
): ChatReply[] {
  if (aliveBots.length === 0) return [];

  const lower = message.toLowerCase();
  const impostors = aliveBots.filter((b) => b.isImpostor);
  const primaryImp = impostors[0] ?? null;
  const crewmates = aliveBots.filter((b) => !b.isImpostor);
  const mentionedBot =
    aliveBots.find((b) => lower.includes(b.name.toLowerCase())) ?? null;

  const existingTexts = new Set(clues.map((c) => c.text.trim().toLowerCase()));
  const replies: ChatReply[] = [];
  const usedNames = new Set<string>();

  const addReply = (bot: BotInput | null | undefined, text: string) => {
    if (!bot || usedNames.has(bot.name)) return;
    const clean = text.trim();
    if (!clean || existingTexts.has(clean.toLowerCase())) return;
    usedNames.add(bot.name);
    existingTexts.add(clean.toLowerCase());
    replies.push({ sender: bot.name, color: bot.color, text: clean });
  };

  // 1. Direct reaction if player named someone
  if (mentionedBot) {
    const brain = getBrain(mentionedBot.name);
    const room = getRealRoom(mentionedBot);
    const recentWitness = mentionedBot.witnessLog?.[mentionedBot.witnessLog.length - 1];

    if (mentionedBot.isImpostor) {
      const scapegoat = crewmates.find((b) => b.name !== mentionedBot.name) ?? null;
      const defl = brain.impostorDeflectLines[0];
      addReply(
        mentionedBot,
        scapegoat
          ? defl(scapegoat.name, getRealRoom(scapegoat))
          : pickRandom(brain.defendLines)
      );
    } else if (recentWitness) {
      addReply(
        mentionedBot,
        `${pickRandom(brain.defendLines)} ask ${recentWitness.targetName}, we crossed in ${recentWitness.room}!`
      );
    } else {
      addReply(
        mentionedBot,
        `${pickRandom(brain.defendLines)} (i was literally in ${room})`
      );
    }

    // Second bot weighs in specifically on mentionedBot using real witnessLog
    const corroborator =
      crewmates.find(
        (b) => !usedNames.has(b.name) && getSightingOf(b, mentionedBot.name) !== null
      ) ?? crewmates.find((b) => !usedNames.has(b.name));

    if (corroborator) {
      const cBrain = getBrain(corroborator.name);
      const sighting = getSightingOf(corroborator, mentionedBot.name);
      if (sighting && !mentionedBot.isImpostor) {
        const vouchFn = cBrain.vouchLines[0];
        addReply(corroborator, vouchFn(mentionedBot.name, sighting.room));
      } else if (sighting && mentionedBot.isImpostor) {
        const accFn = pickRandom(cBrain.accuseLines);
        addReply(corroborator, accFn(mentionedBot.name, sighting.room));
      } else {
        addReply(
          corroborator,
          `wait ${playerName}, i didn't see ${mentionedBot.name} near ${getRealRoom(corroborator)} at all tho`
        );
      }
    }
  }

  // 2. Question-type reasoning from real game state
  const availableCrew = shuffle(crewmates).filter((b) => !usedNames.has(b.name));

  if (/(where|room|locat|were you)/.test(lower) && availableCrew.length > 0) {
    const b1 = availableCrew[0];
    const b2 = availableCrew[1];
    const r1 = getRealRoom(b1);
    const w1 = b1.witnessLog?.[b1.witnessLog.length - 1];
    addReply(
      b1,
      w1
        ? `i was in ${r1}, saw ${w1.targetName} over in ${w1.room}`
        : `i was doing tasks in ${r1} by myself`
    );
    if (b2) {
      addReply(b2, `same, i'm in ${getRealRoom(b2)} right now`);
    }
  } else if (/(vent|engineer)/.test(lower)) {
    const eng = availableCrew.find((b) => b.role === "Engineer") ?? availableCrew[0];
    if (eng) {
      addReply(
        eng,
        eng.role === "Engineer"
          ? `yo i'm Engineer! i hopped vents near ${getRealRoom(eng)}, don't vote me lol`
          : `someone definitely vented near ${primaryImp ? getRealRoom(primaryImp) : "ELECTRICAL"}`
      );
    }
  } else if (/(vital|dead|body|scientist)/.test(lower)) {
    const sci = availableCrew.find((b) => b.role === "Scientist") ?? availableCrew[0];
    const deadList = clues.filter((c) => c.text.toLowerCase().includes("gone")).length;
    if (sci) {
      addReply(
        sci,
        sci.role === "Scientist"
          ? `checked vitals from ${getRealRoom(sci)} — ${deadList > 0 ? "we lost someone" : "watch who was near the body"}`
          : `idk check ${primaryImp ? getRealRoom(primaryImp) : "MEDBAY"}, someone was running from there`
      );
    }
  } else if (/(skip|idk|unsure|wait)/.test(lower) && availableCrew.length > 0) {
    const bold = availableCrew.find((b) => b.name === "Arun" || b.name === "Madhu") ?? availableCrew[0];
    const careful = availableCrew.find((b) => b.name === "Tobi" || b.name === "Selvi") ?? availableCrew[1];
    if (bold && primaryImp) {
      addReply(bold, `nah don't skip, ${primaryImp.name} near ${getRealRoom(primaryImp)} is way too sus`);
    }
    if (careful) {
      addReply(careful, `wait ${playerName}, if we're not 100% sure skipping on 2 impostors is okay too`);
    }
  } else if (availableCrew.length > 0 && replies.length < 2) {
    const responder = availableCrew[0];
    const brain = getBrain(responder.name);
    const impSighting = primaryImp ? getSightingOf(responder, primaryImp.name) : null;
    if (primaryImp && impSighting) {
      const accFn = pickRandom(brain.accuseLines);
      addReply(responder, accFn(primaryImp.name, impSighting.room));
    } else if (primaryImp) {
      const accFn = pickRandom(brain.accuseLines);
      addReply(responder, accFn(primaryImp.name, getRealRoom(primaryImp)));
    } else {
      addReply(responder, pickRandom(brain.defendLines));
    }
  }

  // 3. Impostor chimes in naturally if not yet spoken
  if (primaryImp && !usedNames.has(primaryImp.name) && replies.length < 3) {
    const impBrain = getBrain(primaryImp.name);
    const scapegoat = crewmates.find((b) => !usedNames.has(b.name)) ?? crewmates[0] ?? null;
    const deflFn = impBrain.impostorDeflectLines[0];
    addReply(
      primaryImp,
      scapegoat
        ? deflFn(scapegoat.name, getRealRoom(scapegoat))
        : pickRandom(impBrain.defendLines)
    );
  }

  return replies.slice(0, 3);
}

function parseGeminiReplies(rawText: string, aliveBots: BotInput[]): ChatReply[] {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (!match) return [];
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(parsed)) return [];

  const botByName = new Map(aliveBots.map((b) => [b.name.toLowerCase(), b]));
  const results: ChatReply[] = [];
  const used = new Set<string>();

  for (const entry of parsed as RawGeminiReply[]) {
    if (!entry || typeof entry.sender !== "string" || typeof entry.text !== "string") {
      continue;
    }
    const matchedBot = botByName.get(entry.sender.trim().toLowerCase());
    if (!matchedBot || used.has(matchedBot.name)) continue;
    const text = entry.text.trim();
    if (!text) continue;

    used.add(matchedBot.name);
    results.push({
      sender: matchedBot.name,
      color: matchedBot.color,
      text: text.slice(0, 220),
    });
    if (results.length >= 3) break;
  }

  return results;
}

export async function POST(req: Request) {
  let body: MeetingChatRequest;
  try {
    body = (await req.json()) as MeetingChatRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const playerName =
    typeof body.playerName === "string" && body.playerName.trim()
      ? body.playerName.trim()
      : "Player";
  const bots = Array.isArray(body.bots) ? body.bots : [];
  const clues = Array.isArray(body.clues) ? body.clues : [];

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const aliveBots = bots.filter((b) => b && b.alive && typeof b.name === "string");
  if (aliveBots.length === 0) {
    return NextResponse.json({ replies: [] });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey && groqKey !== "your_groq_api_key_here") {
    try {
      const recentClues = clues
        .slice(-8)
        .map((c) => `${c.sender}: ${c.text}`)
        .join("\n");

      const lowerMsg = message.toLowerCase();
      const mentioned = aliveBots.find((b) => lowerMsg.includes(b.name.toLowerCase()));
      const others = shuffle(aliveBots.filter((b) => b.name !== mentioned?.name));
      const responders = mentioned
        ? [mentioned, ...others.slice(0, 2)]
        : others.slice(0, 3);

      const agentCalls = responders.map(async (bot): Promise<ChatReply | null> => {
        const brain = getBrain(bot.name);
        const witnessed =
          bot.witnessLog && bot.witnessLog.length > 0
            ? bot.witnessLog.map((w) => `${w.targetName} in ${w.room}`).join(", ")
            : "nobody recently";

        const systemPrompt = [
          `You are ${bot.name}, playing Among Us with friends (player is ${playerName}).`,
          `Role: ${bot.role ?? "Crewmate"} (${bot.isImpostor ? "SECRET IMPOSTOR — lie naturally, never confess, deflect onto someone else" : "INNOCENT CREWMATE"})`,
          `Personality: ${brain.personality}`,
          `Speech Style: ${brain.speechStyle}`,
          `Private Memory: You are currently in ${getRealRoom(bot)}. You saw: [${witnessed}].`,
          `Reply with ONLY 1 short natural friend-style chat message (under 18 words). Do NOT include your name prefix or quotes.`,
        ].join("\n");

        const userPrompt = [
          recentClues ? `Chat so far:\n${recentClues}\n` : "",
          `${playerName} just said: "${message}"`,
        ]
          .filter(Boolean)
          .join("\n");

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-120b",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            temperature: 0.9,
            max_tokens: 220,
            reasoning_effort: "low",
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) return null;
        const data = (await response.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
        const clean = raw
          .replace(new RegExp(`^\\*{0,2}${bot.name}\\*{0,2}:\\s*`, "i"), "")
          .replace(/^["']|["']$/g, "")
          .trim();
        if (!clean) return null;
        return { sender: bot.name, color: bot.color, text: clean.slice(0, 200) };
      });

      const settled = await Promise.all(agentCalls);
      const groqReplies = settled.filter((r): r is ChatReply => r !== null);
      if (groqReplies.length > 0) {
        return NextResponse.json({ replies: groqReplies });
      }
    } catch {
      // Fall through to Gemini / local fallback
    }
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const recentClues = clues
        .slice(-8)
        .map((c) => `${c.sender}: ${c.text}`)
        .join("\n");

      const lowerMsg = message.toLowerCase();
      const mentioned = aliveBots.find((b) => lowerMsg.includes(b.name.toLowerCase()));
      const others = shuffle(aliveBots.filter((b) => b.name !== mentioned?.name));
      const responders = mentioned
        ? [mentioned, ...others.slice(0, 2)]
        : others.slice(0, 3);

      // Run each responding character as an INDEPENDENT agent with their own private memory & personality
      const agentCalls = responders.map(async (bot): Promise<ChatReply | null> => {
        const brain = getBrain(bot.name);
        const witnessed =
          bot.witnessLog && bot.witnessLog.length > 0
            ? bot.witnessLog.map((w) => `${w.targetName} in ${w.room}`).join(", ")
            : "nobody recently";

        const agentPrompt = [
          `You are ${bot.name}, playing Among Us with friends.`,
          `Your Role: ${bot.role ?? "Crewmate"} (${bot.isImpostor ? "SECRET IMPOSTOR — lie naturally, never confess" : "INNOCENT CREWMATE"})`,
          `Your Personality: ${brain.personality}`,
          `Your Speech Style: ${brain.speechStyle}`,
          `Your Private Memory: You are in ${getRealRoom(bot)}. You saw: [${witnessed}].`,
          recentClues ? `Chat so far:\n${recentClues}` : "",
          `${playerName} just said: "${message}"`,
          `Reply as ONLY ${bot.name} in 1 short casual sentence (under 18 words) matching your exact Speech Style. Do NOT prefix with your name.`,
        ]
          .filter(Boolean)
          .join("\n");

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: agentPrompt }] }],
              generationConfig: {
                temperature: 0.9,
                maxOutputTokens: 80,
              },
            }),
            signal: AbortSignal.timeout(7000),
          }
        );

        if (!response.ok) return null;
        const data = (await response.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
        const clean = raw.replace(/^["']|["']$/g, "").replace(new RegExp(`^${bot.name}:\\s*`, "i"), "").trim();
        if (!clean) return null;
        return { sender: bot.name, color: bot.color, text: clean.slice(0, 200) };
      });

      const settled = await Promise.all(agentCalls);
      const aiReplies = settled.filter((r): r is ChatReply => r !== null);
      if (aiReplies.length > 0) {
        return NextResponse.json({ replies: aiReplies });
      }
    } catch {
      // Fall back to local grounded brain reasoning
    }
  }

  return NextResponse.json({
    replies: buildLocalReplies(message, playerName, aliveBots, clues),
  });
}
