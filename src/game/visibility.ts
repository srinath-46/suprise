import { ROOMS } from "./skeldMap";

export interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

/**
 * Generates wall segments around the exterior of the walkable room union
 * by checking which edges of each room rectangle are NOT shared with another room.
 * Kept lightweight & fast for 60fps 2D raycasting.
 */
export function buildWallSegments(): Segment[] {
  const segs: Segment[] = [];
  const step = 20;

  const isInsideAny = (x: number, y: number) =>
    ROOMS.some(
      (r) =>
        x > r.bounds.x + 1 &&
        x < r.bounds.x + r.bounds.w - 1 &&
        y > r.bounds.y + 1 &&
        y < r.bounds.y + r.bounds.h - 1
    );

  // Sample edges of each room; merge contiguous non-shared spans into segments
  for (const r of ROOMS) {
    const { x, y, w, h } = r.bounds;

    // Top edge (outside is y - 4)
    let start: number | null = null;
    for (let px = x; px <= x + w; px += step) {
      const blocked = !isInsideAny(px + step * 0.5, y - 4);
      if (blocked && px < x + w) {
        if (start === null) start = px;
      } else if (start !== null) {
        segs.push({ ax: start, ay: y, bx: px, by: y });
        start = null;
      }
    }

    // Bottom edge (outside is y + h + 4)
    start = null;
    for (let px = x; px <= x + w; px += step) {
      const blocked = !isInsideAny(px + step * 0.5, y + h + 4);
      if (blocked && px < x + w) {
        if (start === null) start = px;
      } else if (start !== null) {
        segs.push({ ax: start, ay: y + h, bx: px, by: y + h });
        start = null;
      }
    }

    // Left edge (outside is x - 4)
    start = null;
    for (let py = y; py <= y + h; py += step) {
      const blocked = !isInsideAny(x - 4, py + step * 0.5);
      if (blocked && py < y + h) {
        if (start === null) start = py;
      } else if (start !== null) {
        segs.push({ ax: x, ay: start, bx: x, by: py });
        start = null;
      }
    }

    // Right edge (outside is x + w + 4)
    start = null;
    for (let py = y; py <= y + h; py += step) {
      const blocked = !isInsideAny(x + w + 4, py + step * 0.5);
      if (blocked && py < y + h) {
        if (start === null) start = py;
      } else if (start !== null) {
        segs.push({ ax: x + w, ay: start, bx: x + w, by: py });
        start = null;
      }
    }
  }

  return segs;
}

/**
 * Casts rays in 360 degrees (plus slight offsets to nearby corners) up to maxRadius
 * to build a crisp real-time Among Us line-of-sight visibility polygon.
 */
export function computeVisibilityPolygon(
  ox: number,
  oy: number,
  maxRadius: number,
  segments: Segment[]
): { x: number; y: number }[] {
  // Filter segments within bounding box of maxRadius for speed
  const nearby = segments.filter((s) => {
    const minX = Math.min(s.ax, s.bx);
    const maxX = Math.max(s.ax, s.bx);
    const minY = Math.min(s.ay, s.by);
    const maxY = Math.max(s.ay, s.by);
    return (
      maxX >= ox - maxRadius &&
      minX <= ox + maxRadius &&
      maxY >= oy - maxRadius &&
      minY <= oy + maxRadius
    );
  });

  const angles: number[] = [];
  const baseSteps = 72;
  for (let i = 0; i < baseSteps; i++) {
    angles.push((i / baseSteps) * Math.PI * 2);
  }

  // Add corner-targeting rays for razor-sharp doorway shadows
  for (const s of nearby) {
    const a1 = Math.atan2(s.ay - oy, s.ax - ox);
    const a2 = Math.atan2(s.by - oy, s.bx - ox);
    angles.push(a1 - 0.0005, a1 + 0.0005, a2 - 0.0005, a2 + 0.0005);
  }

  angles.sort((a, b) => a - b);

  const points: { x: number; y: number }[] = [];
  for (const ang of angles) {
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let closestT = maxRadius;

    for (const s of nearby) {
      const sx = s.bx - s.ax;
      const sy = s.by - s.ay;
      const denom = dx * sy - dy * sx;
      if (Math.abs(denom) < 1e-7) continue;

      const qpx = s.ax - ox;
      const qpy = s.ay - oy;
      const t = (qpx * sy - qpy * sx) / denom;
      const u = (qpx * dy - qpy * dx) / denom;

      if (t >= 0 && t < closestT && u >= -0.001 && u <= 1.001) {
        closestT = t;
      }
    }

    points.push({
      x: ox + dx * closestT,
      y: oy + dy * closestT,
    });
  }

  return points;
}
