export type TaskId = "admin" | "medbay" | "memories" | "wiring" | "navigation" | "storage";

export type CameraVantage = "overview" | "medbay" | "memories" | "wiring" | "finale";

export interface SuitColorOption {
  name: string;
  hex: string;
  visorAccent: string;
}

export interface MemoryItem {
  id: string;
  camLabel: string;
  dateLabel: string;
  title: string;
  caption: string;
  /** Place real photos in public/memories/ and update this path (e.g. "/memories/pic1.jpg") */
  imageUrl?: string;
  accentColor: string;
}

export const SUIT_COLORS: SuitColorOption[] = [
  { name: "Rose", hex: "#ec4899", visorAccent: "#fbcfe8" },
  { name: "Cyan", hex: "#22d3ee", visorAccent: "#cffafe" },
  { name: "Red", hex: "#ef4444", visorAccent: "#fecaca" },
  { name: "Purple", hex: "#a855f7", visorAccent: "#e9d5ff" },
  { name: "Lime", hex: "#39e75f", visorAccent: "#bbf7d0" },
  { name: "Black", hex: "#334155", visorAccent: "#cbd5e1" },
];

export const MISSION_CONFIG = {
  /** Change this to her name or nickname */
  crewmateName: "Susshi",
  /** Default suit color */
  defaultSuitHex: "#ec4899",
  /** 4-digit Reactor/Admin Keypad code to unlock the ship */
  passcode: "1629",
  passcodeHint: "Hint: Our special dates",
  /** Target New Year midnight timestamp (local time) */
  targetDateIso: "2027-01-01T00:00:00",
  /** Optional custom 2D character face/portrait image in public/images/crewmate-face.png */
  customCharacterImageUrl: "/images/crewmate-face.png",
  /** Optional custom Blender/realistic 3D character path in public/models/crewmate.glb */
  customModelUrl: "/models/crewmate.glb",

  medbayStats: [
    { label: "Crewmate ID", value: "SKELD-2027-01" },
    { label: "Sus Level", value: "0.00% (Verified Innocent)" },
    { label: "Heart Rate", value: "100% Pure Chaos & Kindness" },
    { label: "2027 Clearance", value: "VIP — Unlimited Smiles" },
  ],

  memories: [
    {
      id: "cam-01",
      camLabel: "CAM 01 — CAFETERIA",
      dateLabel: "CHAPTER 01",
      title: "Where Everything Started",
      caption: "From random conversations to my favorite part of every single day.",
      accentColor: "#38e8ff",
    },
    {
      id: "cam-02",
      camLabel: "CAM 02 — OBSERVATION",
      dateLabel: "CHAPTER 02",
      title: "Little Moments, Big Smiles",
      caption: "No matter how busy life gets, talking to you always feels like home.",
      accentColor: "#ec4899",
    },
    {
      id: "cam-03",
      camLabel: "CAM 03 — NAVIGATION",
      dateLabel: "CHAPTER 03",
      title: "Course Set for 2027",
      caption: "Let's take our time, chase our dreams, and win every round together.",
      accentColor: "#f5c451",
    },
  ] as MemoryItem[],

  newYearLetter: {
    headline: "Happy New Year 2027!",
    subline: "CREWMATES WIN — MISSION ACCOMPLISHED",
    paragraphs: [
      "Another year is about to begin, and out of every person in this huge galaxy, you are still my favorite crewmate.",
      "Thank you for being genuine, warm, and endlessly special. No matter what tasks or challenges 2027 brings, I'm rooting for your dreams every single step of the way.",
      "Here's to more laughs, late-night talks, chasing our goals, and making 2027 unforgettable.",
    ],
    signOff: "— Your Co-Pilot",
  },
};
