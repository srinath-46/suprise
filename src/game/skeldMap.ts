import { TaskId } from "@/config/missionConfig";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef {
  id: string;
  name: string;
  bounds: Rect;
  floorColor: string;
}

export interface DoorwayDef {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: "horizontal" | "vertical";
}

export interface StationDef {
  id: TaskId | "emergency";
  label: string;
  room: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

export const MAP_WIDTH = 2200;
export const MAP_HEIGHT = 1400;

export const SPAWN_POINT = { x: 1100, y: 420 };

export const ROOMS: RoomDef[] = [
  {
    id: "cafeteria",
    name: "CAFETERIA",
    bounds: { x: 840, y: 140, w: 520, h: 420 },
    floorColor: "#465166",
  },
  {
    id: "hall-top-left",
    name: "",
    bounds: { x: 560, y: 260, w: 280, h: 140 },
    floorColor: "#384154",
  },
  {
    id: "medbay",
    name: "MEDBAY",
    bounds: { x: 260, y: 210, w: 320, h: 320 },
    floorColor: "#3d4e5e",
  },
  {
    id: "hall-left",
    name: "",
    bounds: { x: 340, y: 530, w: 140, h: 250 },
    floorColor: "#384154",
  },
  {
    id: "security",
    name: "SECURITY",
    bounds: { x: 140, y: 660, w: 240, h: 260 },
    floorColor: "#3b4254",
  },
  {
    id: "hall-bottom-left",
    name: "",
    bounds: { x: 380, y: 780, w: 460, h: 130 },
    floorColor: "#384154",
  },
  {
    id: "electrical",
    name: "ELECTRICAL",
    bounds: { x: 520, y: 910, w: 320, h: 300 },
    floorColor: "#3c4352",
  },
  {
    id: "hall-center",
    name: "",
    bounds: { x: 1030, y: 560, w: 140, h: 420 },
    floorColor: "#384154",
  },
  {
    id: "admin",
    name: "ADMIN",
    bounds: { x: 1170, y: 640, w: 360, h: 280 },
    floorColor: "#424a5e",
  },
  {
    id: "storage",
    name: "STORAGE",
    bounds: { x: 840, y: 960, w: 520, h: 280 },
    floorColor: "#484d5e",
  },
  {
    id: "hall-right",
    name: "",
    bounds: { x: 1360, y: 270, w: 320, h: 140 },
    floorColor: "#384154",
  },
  {
    id: "navigation",
    name: "NAVIGATION",
    bounds: { x: 1660, y: 180, w: 360, h: 340 },
    floorColor: "#34415c",
  },
];

export const DOORWAYS: DoorwayDef[] = [
  // Cafeteria <-> Hall Top-Left
  { x: 832, y: 260, w: 16, h: 140, orientation: "vertical" },
  // Hall Top-Left <-> MedBay
  { x: 562, y: 260, w: 16, h: 140, orientation: "vertical" },
  // MedBay <-> Hall Left
  { x: 340, y: 522, w: 140, h: 16, orientation: "horizontal" },
  // Hall Left <-> Security
  { x: 340, y: 660, w: 16, h: 120, orientation: "vertical" },
  // Security <-> Hall Bottom-Left
  { x: 372, y: 780, w: 16, h: 130, orientation: "vertical" },
  // Hall Bottom-Left <-> Electrical
  { x: 520, y: 902, w: 320, h: 16, orientation: "horizontal" },
  // Cafeteria <-> Hall Center
  { x: 1030, y: 552, w: 140, h: 16, orientation: "horizontal" },
  // Hall Center <-> Admin
  { x: 1162, y: 640, w: 16, h: 280, orientation: "vertical" },
  // Hall Center <-> Storage
  { x: 1030, y: 952, w: 140, h: 16, orientation: "horizontal" },
  // Cafeteria <-> Hall Right
  { x: 1352, y: 270, w: 16, h: 140, orientation: "vertical" },
  // Hall Right <-> Navigation
  { x: 1660, y: 270, w: 16, h: 140, orientation: "vertical" },
];

export const VENTS = [
  { x: 320, y: 460 },
  { x: 220, y: 850 },
  { x: 580, y: 1140 },
  { x: 1460, y: 850 },
  { x: 1940, y: 340 },
];

export const STATIONS: StationDef[] = [
  {
    id: "emergency",
    label: "EMERGENCY BUTTON",
    room: "CAFETERIA",
    x: 1100,
    y: 340,
    radius: 78,
    color: "#ef4444",
  },
  {
    id: "admin",
    label: "ADMIN: SWIPE CARD",
    room: "ADMIN",
    x: 1360,
    y: 770,
    radius: 82,
    color: "#f5c451",
  },
  {
    id: "medbay",
    label: "MEDBAY: SUBMIT SCAN",
    room: "MEDBAY",
    x: 415,
    y: 365,
    radius: 82,
    color: "#39e75f",
  },
  {
    id: "memories",
    label: "SECURITY: MEMORY LOGS",
    room: "SECURITY",
    x: 245,
    y: 760,
    radius: 82,
    color: "#38e8ff",
  },
  {
    id: "wiring",
    label: "ELECTRICAL: FIX WIRING",
    room: "ELECTRICAL",
    x: 680,
    y: 1030,
    radius: 82,
    color: "#ec4899",
  },
  {
    id: "navigation",
    label: "NAVIGATION: CHART COURSE",
    room: "NAVIGATION",
    x: 1900,
    y: 350,
    radius: 85,
    color: "#38e8ff",
  },
  {
    id: "storage",
    label: "STORAGE: FUEL ENGINES",
    room: "STORAGE",
    x: 1165,
    y: 1140,
    radius: 85,
    color: "#ef4444",
  },
];

/** Checks if a circle (player) is inside the union of walkable room rectangles */
export function isWalkable(px: number, py: number, playerRadius = 22): boolean {
  // Check 4 cardinal points + center so the player stays inside room bounds
  const points = [
    { x: px, y: py },
    { x: px - playerRadius, y: py },
    { x: px + playerRadius, y: py },
    { x: px, y: py - playerRadius },
    { x: px, y: py + playerRadius },
  ];

  return points.every((pt) =>
    ROOMS.some(
      (r) =>
        pt.x >= r.bounds.x &&
        pt.x <= r.bounds.x + r.bounds.w &&
        pt.y >= r.bounds.y &&
        pt.y <= r.bounds.y + r.bounds.h
    )
  );
}

export function getCurrentRoomName(px: number, py: number): string {
  const found = ROOMS.find(
    (r) =>
      r.name &&
      px >= r.bounds.x &&
      px <= r.bounds.x + r.bounds.w &&
      py >= r.bounds.y &&
      py <= r.bounds.y + r.bounds.h
  );
  return found?.name ?? "HALLWAY";
}
