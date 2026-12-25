export type PlayStyle = "rusher" | "careful" | "camper" | "roamer";

export interface CharacterBrain {
  name: string;
  playStyle: PlayStyle;
  speedMultiplier: number;
  taskPauseMin: number;
  taskPauseMax: number;
  personality: string;
  speechStyle: string;
  /** Distinct casual catchphrases / reaction templates for offline/fallback brain */
  defendLines: string[];
  accuseLines: ((target: string, room: string) => string)[];
  vouchLines: ((friend: string, room: string) => string)[];
  impostorDeflectLines: ((scapegoat: string, room: string) => string)[];
}

export const CHARACTER_BRAINS: Record<string, CharacterBrain> = {
  Tobi: {
    name: "Tobi",
    playStyle: "careful",
    speedMultiplier: 1.0,
    taskPauseMin: 2.2,
    taskPauseMax: 3.6,
    personality: "Calm, protective, observant, always backs up Susshi and checks facts.",
    speechStyle: "Warm, steady, logical, calls Susshi by name, avoids panic.",
    defendLines: [
      "Susshi knows I wouldn't pull anything, I was literally finishing tasks calmly.",
      "Relax guys, I've been taking my time on tasks—check my path.",
    ],
    accuseLines: [
      (t, r) => `Wait Susshi, I noticed ${t} acting weird around ${r} earlier.`,
      (t, r) => `Not gonna lie, ${t} left ${r} way too fast when I walked in.`,
    ],
    vouchLines: [
      (f, r) => `${f} is chill, we crossed paths near ${r} and nothing happened.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Hold on, wasn't ${s} near ${r} right before?`,
    ],
  },
  Madhu: {
    name: "Madhu",
    playStyle: "rusher",
    speedMultiplier: 1.18,
    taskPauseMin: 1.2,
    taskPauseMax: 2.2,
    personality: "High energy, expressive, panics fast, uses caps and emojis.",
    speechStyle: "Fast, dramatic, expressive ('WAIT WHAT?!', '😭😭', 'frfr').",
    defendLines: [
      "WAIT WHAT?! why me 😭😭 i was literally speedrunning wires!",
      "bro NOOO i swear i'm innocent, i was rushing tasks!!",
    ],
    accuseLines: [
      (t, r) => `YO ${t.toUpperCase()} WAS IN ${r.toUpperCase()} ALONE 👀👀`,
      (t, r) => `wait why did ${t} run out of ${r} like that?! sus af 😭`,
    ],
    vouchLines: [
      (f, r) => `nah ${f} is safe!! literally saw them in ${r} doing stuff`,
    ],
    impostorDeflectLines: [
      (s, r) => `BRO IT'S ${s.toUpperCase()}!! saw them near ${r} i swear 😭`,
    ],
  },
  Sri: {
    name: "Sri",
    playStyle: "camper",
    speedMultiplier: 0.9,
    taskPauseMin: 3.0,
    taskPauseMax: 4.8,
    personality: "Quiet, analytical, few words, watches Security/Admin closely.",
    speechStyle: "Short, lowercase, blunt, zero fluff.",
    defendLines: [
      "not me. been watching cams/tasks.",
      "i was in one spot the whole time. check someone else.",
    ],
    accuseLines: [
      (t, r) => `${t}. saw them near ${r}.`,
      (t, r) => `watch ${t}, lingered in ${r} too long.`,
    ],
    vouchLines: [
      (f, r) => `${f} is clear. saw them in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `${s} was near ${r}. check them first.`,
    ],
  },
  Selvi: {
    name: "Selvi",
    playStyle: "careful",
    speedMultiplier: 0.94,
    taskPauseMin: 2.5,
    taskPauseMax: 4.0,
    personality: "Sharp detective, questions everyone's alibi, skeptical.",
    speechStyle: "Inquisitive, sharp ('okay but...', 'who saw you?').",
    defendLines: [
      "Okay but I actually have an alibi, I was finishing my task properly.",
      "Don't just guess—I was in the middle of a task, ask who passed me.",
    ],
    accuseLines: [
      (t, r) => `Okay but what was ${t} actually doing in ${r} with nobody else there?`,
      (t, r) => `${t}'s story doesn't add up, I saw them leaving ${r}.`,
    ],
    vouchLines: [
      (f, r) => `I can actually vouch for ${f}, saw them clearly in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Wait, ${s} hasn't explained why they were in ${r} yet.`,
    ],
  },
  Lakshan: {
    name: "Lakshan",
    playStyle: "roamer",
    speedMultiplier: 1.1,
    taskPauseMin: 1.4,
    taskPauseMax: 2.6,
    personality: "Chill, funny, cracks jokes even when accused.",
    speechStyle: "Laid-back, casual ('bro lol', 'vibing', 'ngl').",
    defendLines: [
      "bro lol i was just vibing on tasks, leave me out of this 😅",
      "nah ngl i'm too lazy to even be impostor, check someone else haha",
    ],
    accuseLines: [
      (t, r) => `bro ${t} was moving kinda shady near ${r} ngl 😂`,
      (t, r) => `yo ${t} explain ${r} rn before we yeet you`,
    ],
    vouchLines: [
      (f, r) => `${f} is good vibes, saw them chilling in ${r}`,
    ],
    impostorDeflectLines: [
      (s, r) => `haha wait ${s} was literally lurking in ${r} tho 👀`,
    ],
  },
  Priyan: {
    name: "Priyan",
    playStyle: "rusher",
    speedMultiplier: 1.22,
    taskPauseMin: 1.0,
    taskPauseMax: 1.9,
    personality: "Fast-paced, efficiency-obsessed, lists his exact route.",
    speechStyle: "Quick, direct, lists rooms ('did X then Y, clean').",
    defendLines: [
      "I'm literally speedrunning tasks, no time to kill anyone.",
      "Cleared 2 rooms already, I'm completely clean.",
    ],
    accuseLines: [
      (t, r) => `Checked ${r}—${t} was hanging back instead of doing tasks.`,
      (t, r) => `${t} was stalling near ${r}, looks super sus.`,
    ],
    vouchLines: [
      (f, r) => `${f} was actually doing tasks in ${r}, cleared.`,
    ],
    impostorDeflectLines: [
      (s, r) => `I was fast-tracking tasks while ${s} was idling in ${r}.`,
    ],
  },
  Kavi: {
    name: "Kavi",
    playStyle: "roamer",
    speedMultiplier: 1.05,
    taskPauseMin: 1.8,
    taskPauseMax: 3.0,
    personality: "Friendly, remembers faces, tries to keep the crew together.",
    speechStyle: "Warm, conversational ('hey guys', 'wait I saw...').",
    defendLines: [
      "Hey no, I promise it's not me! I was just trying to find my next task.",
      "Wait why me? I've been walking past everyone peacefully!",
    ],
    accuseLines: [
      (t, r) => `Hey wait, I saw ${t} dart away from ${r} earlier...`,
      (t, r) => `I don't wanna accuse randomly, but ${t} near ${r} felt off.`,
    ],
    vouchLines: [
      (f, r) => `I'm pretty sure ${f} is safe, we passed each other in ${r}!`,
    ],
    impostorDeflectLines: [
      (s, r) => `Wait didn't ${s} go into ${r} by themselves?`,
    ],
  },
  Divya: {
    name: "Divya",
    playStyle: "camper",
    speedMultiplier: 0.96,
    taskPauseMin: 2.6,
    taskPauseMax: 4.2,
    personality: "Cautious, jumpy, watches hallways and vents closely.",
    speechStyle: "Alert, cautious ('i swear', 'be careful').",
    defendLines: [
      "I swear it's not me, I'm literally hiding near tasks so I don't die!",
      "No way, I was staying away from dark hallways!",
    ],
    accuseLines: [
      (t, r) => `Be careful around ${t}, I saw them near ${r} right before!`,
      (t, r) => `I swear ${t} was lurking near the ${r} doorway!`,
    ],
    vouchLines: [
      (f, r) => `${f} didn't hurt me when we were alone in ${r}, so they're safe!`,
    ],
    impostorDeflectLines: [
      (s, r) => `Careful guys, ${s} was sneaking around ${r}!`,
    ],
  },
  Arun: {
    name: "Arun",
    playStyle: "roamer",
    speedMultiplier: 1.14,
    taskPauseMin: 1.5,
    taskPauseMax: 2.7,
    personality: "Bold, confident, loves making big calls in meetings.",
    speechStyle: "Confident, punchy ('100%', 'trust me', 'vote').",
    defendLines: [
      "Trust me it's NOT me, I'm literally carrying the tasks!",
      "Zero chance it's me, I've been everywhere in the open.",
    ],
    accuseLines: [
      (t, r) => `100% ${t} is sus, caught them slipping out of ${r}!`,
      (t, r) => `Trust me, ${t} near ${r} is our best lead right now.`,
    ],
    vouchLines: [
      (f, r) => `${f} is 100% clear, saw them in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Trust me, ${s} was acting super guilty in ${r}!`,
    ],
  },
  Nila: {
    name: "Nila",
    playStyle: "careful",
    speedMultiplier: 0.98,
    taskPauseMin: 2.1,
    taskPauseMax: 3.4,
    personality: "Gentle, observant, notices small details others miss.",
    speechStyle: "Polite, observant ('wait a sec', 'i noticed...').",
    defendLines: [
      "Wait a sec, I was just quietly finishing my tasks—check my route!",
      "Promise it's not me, I've been avoiding crowded rooms.",
    ],
    accuseLines: [
      (t, r) => `Wait a sec, I noticed ${t} lingering near ${r} for no reason.`,
      (t, r) => `Not to point fingers, but ${t} looked super nervous leaving ${r}.`,
    ],
    vouchLines: [
      (f, r) => `${f} seemed totally fine when we crossed paths in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Wait, didn't ${s} walk toward ${r} right before?`,
    ],
  },
  Vikram: {
    name: "Vikram",
    playStyle: "camper",
    speedMultiplier: 0.92,
    taskPauseMin: 2.8,
    taskPauseMax: 4.4,
    personality: "Stoic, methodical, keeps a mental timeline of every room.",
    speechStyle: "Measured, tactical ('timeline', 'check', 'logically').",
    defendLines: [
      "Check the timeline—I was locked into tasks in one sector.",
      "Logically it makes zero sense for it to be me.",
    ],
    accuseLines: [
      (t, r) => `Timeline doesn't match for ${t}—they were near ${r} too long.`,
      (t, r) => `Keep eyes on ${t}, spotted them rotating out of ${r}.`,
    ],
    vouchLines: [
      (f, r) => `${f} checks out, saw them working in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Look at the timeline: ${s} was right by ${r}.`,
    ],
  },
  Meera: {
    name: "Meera",
    playStyle: "rusher",
    speedMultiplier: 1.16,
    taskPauseMin: 1.1,
    taskPauseMax: 2.0,
    personality: "Cheerful, hyper-focused on tasks, chatty in meetings.",
    speechStyle: "Upbeat, fast ('omg', 'literally', 'btw').",
    defendLines: [
      "Omg no!! I'm literally speed-clearing tasks so we can win!",
      "Btw I was nowhere near the body, I've been zooming!",
    ],
    accuseLines: [
      (t, r) => `Omg ${t} was literally just standing in ${r} doing nothing!`,
      (t, r) => `Wait why was ${t} near ${r} all alone tho?!`,
    ],
    vouchLines: [
      (f, r) => `${f} is super safe, we were both doing tasks in ${r}!`,
    ],
    impostorDeflectLines: [
      (s, r) => `Omg check ${s}, saw them sneaking near ${r} earlier!`,
    ],
  },
  Karthik: {
    name: "Karthik",
    playStyle: "roamer",
    speedMultiplier: 1.08,
    taskPauseMin: 1.6,
    taskPauseMax: 2.8,
    personality: "Sarcastic, sharp-tongued, loves calling out bad alibis.",
    speechStyle: "Witty, blunt ('yeah right', 'cap', 'nice try').",
    defendLines: [
      "Yeah right, blame the guy actually doing tasks lol.",
      "Nice try, I was in plain sight the entire round.",
    ],
    accuseLines: [
      (t, r) => `Yeah right ${t}, what were you actually doing in ${r}?`,
      (t, r) => `${t}'s alibi is total cap, saw them near ${r}.`,
    ],
    vouchLines: [
      (f, r) => `${f} is good, saw them grinding in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Nice try, ${s} was literally camping ${r} earlier.`,
    ],
  },
  Ananya: {
    name: "Ananya",
    playStyle: "careful",
    speedMultiplier: 1.02,
    taskPauseMin: 2.0,
    taskPauseMax: 3.3,
    personality: "Composed, diplomatic, tries to narrow down suspects cleanly.",
    speechStyle: "Clear, calm ('let's think', 'from what I saw').",
    defendLines: [
      "Let's think calmly—I was finishing my tasks and passed people on the way.",
      "From what I saw, I'm completely clear; check who was isolated.",
    ],
    accuseLines: [
      (t, r) => `From what I saw, ${t} was heading out of ${r} pretty fast.`,
      (t, r) => `Can ${t} explain why they were near ${r} just now?`,
    ],
    vouchLines: [
      (f, r) => `I can clear ${f}, they were doing tasks in ${r}.`,
    ],
    impostorDeflectLines: [
      (s, r) => `Let's check ${s} first—they were spotted near ${r}.`,
    ],
  },
};

export function getBrain(name: string): CharacterBrain {
  return CHARACTER_BRAINS[name] ?? CHARACTER_BRAINS.Tobi;
}
