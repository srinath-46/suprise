import { DOORWAYS } from "@/game/skeldMap";

/**
 * Hand-crafted 2.5D Oblique Props, Hallway Details & Doorway Thresholds
 * for The Skeld (Cafeteria, MedBay, Security, Electrical, Admin, Storage, Navigation).
 */

export function drawDoorwayThresholds(ctx: CanvasRenderingContext2D) {
  for (const d of DOORWAYS) {
    ctx.save();
    if (d.orientation === "vertical") {
      // Recessed metallic threshold plate
      ctx.fillStyle = "#2b3342";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 3;
      ctx.fillRect(d.x, d.y + 4, d.w, d.h - 8);
      ctx.strokeRect(d.x, d.y + 4, d.w, d.h - 8);

      // Ribbed tread bars
      ctx.fillStyle = "#181d26";
      for (let ty = d.y + 12; ty < d.y + d.h - 10; ty += 12) {
        ctx.fillRect(d.x + 3, ty, d.w - 6, 4);
      }

      // Doorjamb end caps
      ctx.fillStyle = "#4b576b";
      ctx.fillRect(d.x - 2, d.y - 2, d.w + 4, 10);
      ctx.strokeRect(d.x - 2, d.y - 2, d.w + 4, 10);
      ctx.fillRect(d.x - 2, d.y + d.h - 8, d.w + 4, 10);
      ctx.strokeRect(d.x - 2, d.y + d.h - 8, d.w + 4, 10);

      // Subtle yellow hazard pips on jambs
      ctx.fillStyle = "#eab308";
      ctx.fillRect(d.x + 2, d.y + 1, d.w - 4, 3);
      ctx.fillRect(d.x + 2, d.y + d.h - 4, d.w - 4, 3);
    } else {
      // Horizontal doorway threshold
      ctx.fillStyle = "#2b3342";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 3;
      ctx.fillRect(d.x + 4, d.y, d.w - 8, d.h);
      ctx.strokeRect(d.x + 4, d.y, d.w - 8, d.h);

      // Ribbed tread bars
      ctx.fillStyle = "#181d26";
      for (let tx = d.x + 12; tx < d.x + d.w - 10; tx += 12) {
        ctx.fillRect(tx, d.y + 3, 4, d.h - 6);
      }

      // Doorjamb end caps
      ctx.fillStyle = "#4b576b";
      ctx.fillRect(d.x - 2, d.y - 2, 10, d.h + 4);
      ctx.strokeRect(d.x - 2, d.y - 2, 10, d.h + 4);
      ctx.fillRect(d.x + d.w - 8, d.y - 2, 10, d.h + 4);
      ctx.strokeRect(d.x + d.w - 8, d.y - 2, 10, d.h + 4);

      // Subtle yellow hazard pips on jambs
      ctx.fillStyle = "#eab308";
      ctx.fillRect(d.x + 1, d.y + 2, 3, d.h - 4);
      ctx.fillRect(d.x + d.w - 4, d.y + 2, 3, d.h - 4);
    }
    ctx.restore();
  }
}

function drawGratingStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  horizontal: boolean
) {
  ctx.save();
  ctx.fillStyle = "#1b212c";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 2.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = "#4b5568";
  if (horizontal) {
    for (let gx = x + 6; gx < x + w - 4; gx += 10) {
      ctx.fillRect(gx, y + 3, 4, h - 6);
    }
  } else {
    for (let gy = y + 6; gy < y + h - 4; gy += 10) {
      ctx.fillRect(x + 3, gy, w - 6, 4);
    }
  }
  ctx.restore();
}

function drawFloorPipe(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Pipe highlight
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 1);
  ctx.lineTo(x2, y2 - 1);
  ctx.stroke();
  ctx.restore();
}

function drawDirectionChevron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = "rgba(234, 179, 8, 0.28)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(4, 0);
  ctx.lineTo(-8, 10);
  ctx.stroke();
  ctx.restore();
}

export function drawHallwayDetails(ctx: CanvasRenderingContext2D) {
  // Metallic grating strips in each hallway
  drawGratingStrip(ctx, 600, 314, 200, 32, true); // hall-top-left
  drawGratingStrip(ctx, 1400, 324, 240, 32, true); // hall-right
  drawGratingStrip(ctx, 394, 575, 32, 170, false); // hall-left
  drawGratingStrip(ctx, 430, 829, 360, 32, true); // hall-bottom-left
  drawGratingStrip(ctx, 1084, 605, 32, 310, false); // hall-center

  // Floor pipes running neatly along hallway walls
  drawFloorPipe(ctx, 590, 286, 815, 286, "#7c5a44");
  drawFloorPipe(ctx, 590, 376, 815, 376, "#4f6b80");
  drawFloorPipe(ctx, 1385, 296, 1645, 296, "#4f6b80");
  drawFloorPipe(ctx, 1385, 386, 1645, 386, "#7c5a44");
  drawFloorPipe(ctx, 1054, 585, 1054, 935, "#596579");
  drawFloorPipe(ctx, 1146, 585, 1146, 935, "#7c5a44");
  drawFloorPipe(ctx, 405, 804, 815, 804, "#596579");

  // Subtle painted directional chevrons
  drawDirectionChevron(ctx, 805, 330, 0);
  drawDirectionChevron(ctx, 595, 330, Math.PI);
  drawDirectionChevron(ctx, 1390, 340, 0);
  drawDirectionChevron(ctx, 1630, 340, 0);
  drawDirectionChevron(ctx, 1100, 595, Math.PI / 2);
  drawDirectionChevron(ctx, 1100, 920, Math.PI / 2);
}

export function drawSkeldRoomProps(ctx: CanvasRenderingContext2D, now: number, isScanning: boolean) {
  // 1. CAFETERIA: 4 Blue Crew Tables + Stools around the central Emergency Table
  const cafeTables = [
    { x: 935, y: 235, hasTray: true },
    { x: 1265, y: 235, hasTray: false },
    { x: 935, y: 455, hasTray: false },
    { x: 1265, y: 455, hasTray: true },
  ];
  for (const t of cafeTables) {
    const stools = [
      { dx: -44, dy: 0 },
      { dx: 44, dy: 0 },
      { dx: 0, dy: -40 },
      { dx: 0, dy: 40 },
    ];
    for (const s of stools) {
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.beginPath();
      ctx.ellipse(t.x + s.dx, t.y + s.dy + 5, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#5b7c99";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(t.x + s.dx, t.y + s.dy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(t.x + s.dx - 2, t.y + s.dy - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Table Shadow
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(t.x, t.y + 8, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Table Top
    ctx.fillStyle = "#7a9bb8";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner highlight ring
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 24, 0, Math.PI * 2);
    ctx.stroke();

    if (t.hasTray) {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 2;
      ctx.fillRect(t.x - 10, t.y - 7, 16, 11);
      ctx.strokeRect(t.x - 10, t.y - 7, 16, 11);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(t.x + 11, t.y + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Cafeteria Panoramic Observation Glass Windows (Top Wall)
  for (const wx of [930, 1100, 1270]) {
    ctx.fillStyle = "#0d1f33";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 4;
    ctx.fillRect(wx - 50, 120, 100, 24);
    ctx.strokeRect(wx - 50, 120, 100, 24);

    // Subtle stars visible in window
    ctx.fillStyle = "rgba(226, 240, 255, 0.7)";
    ctx.fillRect(wx - 32, 127, 2, 2);
    ctx.fillRect(wx + 12, 134, 2, 2);
    ctx.fillRect(wx + 34, 126, 2, 2);

    // Glass reflection streak
    ctx.fillStyle = "rgba(120, 220, 255, 0.24)";
    ctx.fillRect(wx - 42, 124, 84, 6);
  }

  // Cafeteria Right-Side Trash Chute
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.fillRect(1318, 456, 36, 56);
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.5;
  ctx.fillRect(1322, 450, 34, 54);
  ctx.strokeRect(1322, 450, 34, 54);
  // Chute opening
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(1329, 460, 20, 24);
  // Hazard stripe strip
  ctx.fillStyle = "#eab308";
  ctx.fillRect(1326, 490, 26, 7);
  ctx.fillStyle = "#111827";
  ctx.fillRect(1332, 490, 6, 7);
  ctx.fillRect(1344, 490, 6, 7);
  // Lever handle
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(1317, 474, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. MEDBAY: Clinical Floor Strip + 4 Medical Beds + Glass Divider + Glowing Scanner Pad
  ctx.fillStyle = "rgba(186, 230, 253, 0.08)";
  ctx.fillRect(272, 236, 296, 276);

  for (const bx of [298, 368, 438, 508]) {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(bx - 21, 240, 42, 66);

    // Bed Frame
    ctx.fillStyle = "#94a3b8";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 3;
    ctx.fillRect(bx - 19, 234, 38, 62);
    ctx.strokeRect(bx - 19, 234, 38, 62);

    // Pillow
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(bx - 13, 240, 26, 12);

    // Teal Blanket
    ctx.fillStyle = "#2dd4bf";
    ctx.fillRect(bx - 15, 258, 30, 34);
  }

  // MedBay Glass Divider between beds & scanner
  ctx.save();
  ctx.fillStyle = "rgba(103, 232, 249, 0.22)";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 2.5;
  ctx.fillRect(276, 308, 288, 9);
  ctx.strokeRect(276, 308, 288, 9);
  // Stanchion posts
  ctx.fillStyle = "#64748b";
  for (const px of [276, 372, 468, 558]) {
    ctx.fillRect(px - 3, 305, 6, 15);
    ctx.strokeRect(px - 3, 305, 6, 15);
  }
  ctx.restore();

  // MedBay Scanner Base Detail
  ctx.fillStyle = "rgba(57, 231, 95, 0.16)";
  ctx.beginPath();
  ctx.arc(415, 365, isScanning ? 50 + Math.sin(now / 120) * 5 : 44, 0, Math.PI * 2);
  ctx.fill();

  // 3. SECURITY: 4-Monitor CRT Bank + Swivel Chair
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.fillRect(169, 682, 166, 44);

  ctx.fillStyle = "#273042";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 4;
  ctx.fillRect(165, 674, 166, 42);
  ctx.strokeRect(165, 674, 166, 42);

  for (let i = 0; i < 4; i++) {
    const sx = 175 + i * 38;
    ctx.fillStyle = "#0a1e2e";
    ctx.fillRect(sx, 681, 30, 24);
    ctx.fillStyle = Math.sin(now / 300 + i) > 0 ? "#38e8ff" : "#1d7a8c";
    ctx.fillRect(sx + 3, 684, 24, 16);
    // Blinking REC dot
    if (i === 0 && Math.sin(now / 250) > 0) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(sx + 23, 688, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Security Swivel Chair
  ctx.save();
  ctx.translate(206, 738);
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.roundRect(-11, 6, 22, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. ELECTRICAL: Yellow/Black Hazard Floor Stripes + Breaker Boxes + Thick Colored Cables
  ctx.save();
  ctx.fillStyle = "#eab308";
  ctx.fillRect(536, 924, 288, 12);
  ctx.fillStyle = "#111827";
  for (let hx = 536; hx < 820; hx += 24) {
    ctx.fillRect(hx, 924, 12, 12);
  }
  ctx.restore();

  // Breaker Boxes along top wall
  for (const bx of [548, 742]) {
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 3.5;
    ctx.fillRect(bx, 938, 62, 28);
    ctx.strokeRect(bx, 938, 62, 28);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(bx + 10, 946, 8, 5);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(bx + 24, 946, 8, 5);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(bx + 42, 944, 10, 14);
  }

  // Thick Colored Cables on Floor with Dark Outline
  const cablePaths = [
    { col: "#ef4444", x: 642 },
    { col: "#38e8ff", x: 666 },
    { col: "#f5c451", x: 690 },
    { col: "#ec4899", x: 714 },
  ];
  cablePaths.forEach((c) => {
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(c.x, 938);
    ctx.lineTo(c.x, 1006);
    ctx.stroke();

    ctx.strokeStyle = c.col;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(c.x, 938);
    ctx.lineTo(c.x, 1006);
    ctx.stroke();
  });

  // 5. ADMIN: Iconic Glowing Green Admin Map Table + Card Swipe Desk
  ctx.fillStyle = "rgba(0,0,0,0.36)";
  ctx.fillRect(1208, 725, 114, 72);

  ctx.fillStyle = "#334155";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 4;
  ctx.fillRect(1204, 715, 114, 68);
  ctx.strokeRect(1204, 715, 114, 68);

  // Glowing Map Screen
  ctx.fillStyle = "#052e20";
  ctx.fillRect(1215, 725, 92, 48);
  ctx.strokeStyle = "#39e75f";
  ctx.lineWidth = 2;
  ctx.strokeRect(1215, 725, 92, 48);

  // Skeld Silhouette on Admin Map
  ctx.fillStyle = "rgba(57, 231, 95, 0.25)";
  ctx.strokeStyle = "#39e75f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(1248, 732, 24, 14); // Cafeteria
  ctx.rect(1224, 738, 18, 16); // Med/Security wing
  ctx.rect(1278, 740, 20, 12); // Nav wing
  ctx.rect(1250, 752, 20, 14); // Storage
  ctx.fill();
  ctx.stroke();

  // Blinking Crewmate Map Blips
  if (Math.sin(now / 260) > -0.2) {
    ctx.fillStyle = "#39e75f";
    ctx.fillRect(1256, 736, 6, 6);
    ctx.fillRect(1284, 743, 6, 6);
  }

  // Card Swipe Desk Base (under Admin station at 1360, 770)
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(1332, 748, 56, 46);
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3;
  ctx.fillRect(1330, 744, 56, 44);
  ctx.strokeRect(1330, 744, 56, 44);

  // 6. STORAGE: Cargo Crates & Red Fuel Canisters
  const crates = [
    { x: 890, y: 1025, w: 56, h: 48, c: "#8b6f47" },
    { x: 954, y: 1052, w: 46, h: 42, c: "#735a38" },
    { x: 1220, y: 1035, w: 58, h: 48, c: "#64748b" },
    { x: 1264, y: 1120, w: 52, h: 44, c: "#8b6f47" },
  ];
  for (const cr of crates) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(cr.x + 4, cr.y + 8, cr.w, cr.h);

    ctx.fillStyle = cr.c;
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 3.5;
    ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
    ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);

    // Crate X-brace
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cr.x + 6, cr.y + 6);
    ctx.lineTo(cr.x + cr.w - 6, cr.y + cr.h - 6);
    ctx.moveTo(cr.x + cr.w - 6, cr.y + 6);
    ctx.lineTo(cr.x + 6, cr.y + cr.h - 6);
    ctx.stroke();
  }

  // Red Fuel Cans
  for (const fc of [
    { x: 1165, y: 1140 },
    { x: 912, y: 1152 },
  ]) {
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fillRect(fc.x + 3, fc.y + 5, 26, 32);
    ctx.fillStyle = "#dc2626";
    ctx.strokeStyle = "#0b0e14";
    ctx.lineWidth = 3;
    ctx.fillRect(fc.x, fc.y, 26, 32);
    ctx.strokeRect(fc.x, fc.y, 26, 32);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(fc.x + 4, fc.y - 4, 8, 5);
  }

  // 7. NAVIGATION: Panoramic Front Space Window + Cockpit Helm Console (clear of vent at 1940, 340)
  ctx.fillStyle = "#0c1e33";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 4;
  ctx.fillRect(1992, 210, 26, 280);
  ctx.strokeRect(1992, 210, 26, 280);

  // Window mullions & glass glare
  ctx.fillStyle = "rgba(120, 220, 255, 0.22)";
  ctx.fillRect(1996, 220, 7, 260);
  ctx.fillStyle = "#1b2029";
  ctx.fillRect(1992, 298, 26, 6);
  ctx.fillRect(1992, 396, 26, 6);

  // Upper Cockpit Helm Console
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.fillRect(1918, 240, 50, 62);
  ctx.fillStyle = "#2b3648";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3.5;
  ctx.fillRect(1914, 234, 50, 60);
  ctx.strokeRect(1914, 234, 50, 60);
  ctx.fillStyle = "#0a2538";
  ctx.fillRect(1922, 242, 34, 44);
  ctx.strokeStyle = "#38e8ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1939, 264, 11, 0, Math.PI * 1.4);
  ctx.stroke();

  // Pilot Chair
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = "#0b0e14";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1884, 264, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lower Navigation Thruster Console
  ctx.fillStyle = "#2b3648";
  ctx.fillRect(1914, 404, 50, 60);
  ctx.strokeRect(1914, 404, 50, 60);
  ctx.fillStyle = "#38e8ff";
  ctx.fillRect(1924, 416, 28, 36);
}
