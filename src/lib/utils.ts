import type { Point2D, Wall, Socket, LightSwitch, Light, Distributor, Room } from '@/types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return 'id_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function snapToGrid(point: Point2D, gridCm: number): Point2D {
  const g = gridCm / 100;
  return { x: Math.round(point.x / g) * g, y: Math.round(point.y / g) * g };
}

export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function isPointNearWall(point: Point2D, wall: Wall, threshold = 0.15): boolean {
  return pointToWallDistance(point, wall) < threshold;
}

export function pointToWallDistance(point: Point2D, wall: Wall): number {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return distance(point, wall.start);
  const t = Math.max(0, Math.min(1, ((point.x - wall.start.x) * dx + (point.y - wall.start.y) * dy) / lenSq));
  const proj = { x: wall.start.x + t * dx, y: wall.start.y + t * dy };
  return distance(point, proj);
}

export function projectPointOnWall(point: Point2D, wall: Wall): Point2D {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return { ...wall.start };
  const t = Math.max(0, Math.min(1, ((point.x - wall.start.x) * dx + (point.y - wall.start.y) * dy) / lenSq));
  return { x: wall.start.x + t * dx, y: wall.start.y + t * dy };
}

export function pointToPolylineDistance(point: Point2D, polyline: Point2D[]): number {
  let minDist = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const a = polyline[i], b = polyline[i + 1];
    const dx = b.x - a.x, dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) {
      const d = Math.hypot(point.x - a.x, point.y - a.y);
      if (d < minDist) minDist = d;
      continue;
    }
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lenSq));
    const projX = a.x + t * dx, projY = a.y + t * dy;
    const d = Math.hypot(point.x - projX, point.y - projY);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

/** Determine which side of a wall faces "inside" (towards the room center).
 *  Tests both wallFaceRotation angles and picks the one pointing toward centroid.
 *  Canvas Y is inverted (grows downward), so we flip Y for the dot test. */
export function determineSide(wall: Wall, allWalls: Wall[], rooms: Room[] = []): 'inside' | 'outside' {
  // Use nearest room's centroid if rooms exist, otherwise fall back to global wall centroid
  let cx: number, cy: number;

  if (rooms.length > 0) {
    // Find room(s) that share this wall — use their centroid
    const wallMidX = (wall.start.x + wall.end.x) / 2;
    const wallMidY = (wall.start.y + wall.end.y) / 2;

    // Find rooms that contain this wall
    const sharingRooms = rooms.filter((r) => r.wallIds?.includes(wall.id));

    if (sharingRooms.length >= 2) {
      // Wall shared by 2 rooms: pick the one whose centroid is closer
      const sorted = [...sharingRooms].sort((a, b) => {
        const da = Math.hypot(a.centroid.x - wallMidX, a.centroid.y - wallMidY);
        const db = Math.hypot(b.centroid.x - wallMidX, b.centroid.y - wallMidY);
        return da - db;
      });
      cx = sorted[0].centroid.x;
      cy = sorted[0].centroid.y;
    } else if (sharingRooms.length === 1) {
      cx = sharingRooms[0].centroid.x;
      cy = sharingRooms[0].centroid.y;
    } else {
      // No room shares this wall — use nearest room centroid
      let bestDist = Infinity, bestRoom = rooms[0];
      for (const r of rooms) {
        const d = Math.hypot(r.centroid.x - wallMidX, r.centroid.y - wallMidY);
        if (d < bestDist) { bestDist = d; bestRoom = r; }
      }
      cx = bestRoom.centroid.x;
      cy = bestRoom.centroid.y;
    }
  } else {
    // Fallback: global wall centroid
    let sumX = 0, sumY = 0, count = 0;
    for (const w of allWalls) {
      sumX += w.start.x + w.end.x;
      sumY += w.start.y + w.end.y;
      count += 2;
    }
    if (count === 0) return 'inside';
    cx = sumX / count;
    cy = sumY / count;
  }

  const wallAng = Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x);
  const insideAng = wallAng + Math.PI / 2;
  const outsideAng = wallAng - Math.PI / 2;

  const mx = (wall.start.x + wall.end.x) / 2;
  const my = (wall.start.y + wall.end.y) / 2;
  const vx = cx - mx;
  const vy = cy - my;

  // NOTE: inverted because canvas Y is flipped
  const dotInside = Math.cos(insideAng) * vx + (-Math.sin(insideAng)) * vy;
  const dotOutside = Math.cos(outsideAng) * vx + (-Math.sin(outsideAng)) * vy;

  // INVERTED: 'inside' now means pointing TOWARD the room
  return dotInside > dotOutside ? 'outside' : 'inside';
}

export function findWallAtPoint(point: Point2D, walls: Wall[], threshold = 0.25): Wall | null {
  let best: Wall | null = null;
  let bestDist = threshold;
  for (const w of walls) {
    const d = pointToWallDistance(point, w);
    if (d < bestDist) { bestDist = d; best = w; }
  }
  return best;
}

export function getWallLength(wall: Wall): number {
  return distance(wall.start, wall.end);
}

export function formatDimension(meters: number): string {
  if (meters >= 1) return `${meters.toFixed(2)} m`;
  return `${Math.round(meters * 100)} cm`;
}



/** Generate a wall-following cable path using Dijkstra on wall-point graph.
 * Every wall endpoint and every device drop-point is a graph node.
 * Edges connect consecutive points on the same wall.
 * The shortest wall-following path is always found. */
export function generateCablePath(
  startId: string,
  endId: string,
  walls: Wall[],
  sockets: Socket[],
  switches: LightSwitch[],
  lights: Light[],
  distributors: Distributor[]
): Point2D[] {
  if (walls.length === 0) return [];

  const findDevice = (id: string) => {
    const s = sockets.find((x) => x.id === id);
    if (s) return { pos: s.position, wallId: s.wallId };
    const sw = switches.find((x) => x.id === id);
    if (sw) return { pos: sw.position, wallId: sw.wallId };
    const l = lights.find((x) => x.id === id);
    if (l) return { pos: l.position, wallId: null };
    const d = distributors.find((x) => x.id === id);
    if (d) return { pos: d.position, wallId: d.wallId };
    return null;
  };

  const projOnWall = (pt: Point2D, w: Wall): Point2D => {
    const dx = w.end.x - w.start.x;
    const dy = w.end.y - w.start.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return { ...w.start };
    const t = Math.max(0, Math.min(1, ((pt.x - w.start.x) * dx + (pt.y - w.start.y) * dy) / lenSq));
    return { x: w.start.x + t * dx, y: w.start.y + t * dy };
  };

  const nearestWall = (pt: Point2D): Wall => {
    let best = walls[0], bestD = Infinity;
    for (const w of walls) {
      const d = pointToWallDistance(pt, w);
      if (d < bestD) { bestD = d; best = w; }
    }
    return best;
  };

  const start = findDevice(startId);
  const end = findDevice(endId);
  if (!start || !end) return [];

  // Same wall -> direct line
  if (start.wallId && end.wallId && start.wallId === end.wallId) {
    return [start.pos, end.pos];
  }

  const sWall = start.wallId ? walls.find((w) => w.id === start.wallId) : null;
  const eWall = end.wallId ? walls.find((w) => w.id === end.wallId) : null;
  const sw = sWall || nearestWall(start.pos);
  const ew = eWall || nearestWall(end.pos);

  // Drop points: projection on wall for ALL devices (ensures point is on the wall graph)
  const sDrop = projOnWall(start.pos, sw);
  const eDrop = projOnWall(end.pos, ew);

  // --- Build graph: all wall endpoints + drop points ---
  // Collect unique points
  const points: Point2D[] = [];
  const seen = new Set<string>();
  const addPt = (p: Point2D) => {
    const k = `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
    if (!seen.has(k)) { seen.add(k); points.push(p); }
  };

  for (const w of walls) {
    addPt(w.start);
    addPt(w.end);
  }
  addPt(sDrop);
  addPt(eDrop);

  // Build adjacency: points on the same wall are connected
  const adj = new Map<number, Array<{ idx: number; dist: number }>>();
  for (let i = 0; i < points.length; i++) adj.set(i, []);

  for (const w of walls) {
    // Find all points on this wall
    const wallPts: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const proj = projOnWall(points[i], w);
      if (distance(points[i], proj) < 0.01) wallPts.push(i);
    }
    // Sort along wall
    const dx = w.end.x - w.start.x;
    const dy = w.end.y - w.start.y;
    const axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    wallPts.sort((a, b) => axis === 'x' ? points[a].x - points[b].x : points[a].y - points[b].y);
    // Connect consecutive
    for (let i = 0; i < wallPts.length - 1; i++) {
      const a = wallPts[i], b = wallPts[i+1];
      const d = distance(points[a], points[b]);
      adj.get(a)!.push({ idx: b, dist: d });
      adj.get(b)!.push({ idx: a, dist: d });
    }
  }

  // Find start/end indices
  const startIdx = points.findIndex(p => distance(p, sDrop) < 0.01);
  const endIdx = points.findIndex(p => distance(p, eDrop) < 0.01);
  if (startIdx === -1 || endIdx === -1) return [start.pos, end.pos];

  // --- Dijkstra ---
  const dist = new Array(points.length).fill(Infinity);
  const prev = new Array<number | null>(points.length).fill(null);
  const visited = new Set<number>();
  dist[startIdx] = 0;

  while (true) {
    let minDist = Infinity, u = -1;
    for (let i = 0; i < points.length; i++) {
      if (!visited.has(i) && dist[i] < minDist) { minDist = dist[i]; u = i; }
    }
    if (u === -1 || u === endIdx) break;
    visited.add(u);
    for (const n of adj.get(u) || []) {
      const nd = dist[u] + n.dist;
      if (nd < dist[n.idx]) { dist[n.idx] = nd; prev[n.idx] = u; }
    }
  }

  if (dist[endIdx] === Infinity) return [start.pos, end.pos];

  // Reconstruct path
  const pathIdx: number[] = [];
  let cur: number | null = endIdx;
  while (cur !== null) { pathIdx.unshift(cur); cur = prev[cur]; }

  const result: Point2D[] = [];
  // Start device position + drop to wall (if off-wall)
  result.push(start.pos);
  if (distance(start.pos, sDrop) > 0.01) result.push(sDrop);
  // Intermediate wall points (skip startIdx and endIdx - those are drops)
  for (let i = 1; i < pathIdx.length - 1; i++) {
    result.push(points[pathIdx[i]]);
  }
  // Drop to wall (if off-wall) + end device
  if (distance(result[result.length - 1], eDrop) > 0.01) result.push(eDrop);
  result.push(end.pos);

  return result;
}
export function getPhaseColor(phase: string): string {
  switch (phase) {
    case 'L1': return '#C44D3E';
    case 'L2': return '#5B9A3D';
    case 'L3': return '#4A90D9';
    case 'L123': return '#9C27B0';
    case 'N':  return '#6B6860';
    case 'PE': return '#4CAF50';
    default:   return '#8A8580';
  }
}

export function magnetSnapToWallEndpoints(point: Point2D, walls: Wall[], threshold = 0.25): Point2D {
  let best = point, bestDist = threshold;
  for (const w of walls) {
    const ds = distance(point, w.start);
    const de = distance(point, w.end);
    if (ds < bestDist) { bestDist = ds; best = { ...w.start }; }
    if (de < bestDist) { bestDist = de; best = { ...w.end }; }
  }
  return best;
}

export function magnetSnapToAxis(point: Point2D, origin: Point2D, threshold = 0.15): Point2D {
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  if (Math.abs(dy) < threshold) return { x: point.x, y: origin.y };
  if (Math.abs(dx) < threshold) return { x: origin.x, y: point.y };
  return point;
}

// ── Wall segments for door/window holes ──

export interface WallSegment {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export function getWallSegments(
  wall: Wall,
  doors: { position: number; width: number; height: number }[],
  windows: { position: number; width: number; height: number; sillHeight: number }[],
): WallSegment[] {
  const wallLen = getWallLength(wall);
  const wallH = wall.height / 100;
  if (doors.length === 0 && windows.length === 0) {
    return [{ x1: 0, x2: wallLen, y1: 0, y2: wallH }];
  }
  const bounds = new Set<number>([0, wallLen]);
  for (const d of doors) { bounds.add(Math.max(0, d.position)); bounds.add(Math.min(wallLen, d.position + d.width / 100)); }
  for (const w of windows) { bounds.add(Math.max(0, w.position)); bounds.add(Math.min(wallLen, w.position + w.width / 100)); }
  const xs = Array.from(bounds).sort((a, b) => a - b);
  const segments: WallSegment[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const segX1 = xs[i], segX2 = xs[i + 1];
    const cx = (segX1 + segX2) / 2;
    if (segX2 - segX1 < 0.001) continue;
    const holes: Array<{ y1: number; y2: number }> = [];
    for (const d of doors) { if (d.position <= cx && d.position + d.width / 100 >= cx) holes.push({ y1: 0, y2: d.height / 100 }); }
    for (const w of windows) { if (w.position <= cx && w.position + w.width / 100 >= cx) holes.push({ y1: w.sillHeight / 100, y2: (w.sillHeight + w.height) / 100 }); }
    holes.sort((a, b) => a.y1 - b.y1);
    const merged: Array<{ y1: number; y2: number }> = [];
    for (const h of holes) {
      if (merged.length === 0 || merged[merged.length - 1].y2 < h.y1) merged.push({ ...h });
      else merged[merged.length - 1].y2 = Math.max(merged[merged.length - 1].y2, h.y2);
    }
    let curY = 0;
    for (const h of merged) { if (curY < h.y1 - 0.001) segments.push({ x1: segX1, x2: segX2, y1: curY, y2: h.y1 }); curY = Math.max(curY, h.y2); }
    if (curY < wallH - 0.001) segments.push({ x1: segX1, x2: segX2, y1: curY, y2: wallH });
  }
  return segments;
}

// ── Simple room detection (just enough for labels) ──

export interface DetectedRoom {
  id: string;
  name: string;
  polygon: Point2D[];
  centroid: Point2D;
  area: number;
}

function pointKey(p: Point2D): string { return `${p.x.toFixed(4)},${p.y.toFixed(4)}`; }

function pointInPoly(pt: Point2D, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    if ((yi > pt.y) !== (yj > pt.y) && (pt.x < (xj - xi) * (pt.y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  return pointInPoly(pt, poly);
}

function stableRoomId(poly: Point2D[]): string {
  const hash = poly.map(p => `${p.x.toFixed(3)}_${p.y.toFixed(3)}`).sort().join('__');
  let h = 0;
  for (let i = 0; i < hash.length; i++) { h = ((h << 5) - h + hash.charCodeAt(i)) | 0; }
  return 'room_' + Math.abs(h).toString(36).substring(0, 12);
}

export function detectRooms(walls: Wall[]): DetectedRoom[] {
  if (walls.length < 3) return [];

  // 1. Split walls at T-junctions
  function onSeg(pt: Point2D, a: Point2D, b: Point2D, tol = 0.005): boolean {
    const dx = b.x - a.x, dy = b.y - a.y, ls = dx * dx + dy * dy;
    if (ls < 1e-12) return distance(pt, a) < tol;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / ls));
    return distance(pt, { x: a.x + t * dx, y: a.y + t * dy }) < tol;
  }

  const splitWalls: Array<{ start: Point2D; end: Point2D }> = [];
  for (const w of walls) {
    const pts: Array<{ t: number; pt: Point2D }> = [{ t: 0, pt: w.start }, { t: 1, pt: w.end }];
    for (const o of walls) {
      if (o.id === w.id) continue;
      for (const pt of [o.start, o.end]) {
        if (onSeg(pt, w.start, w.end)) {
          const dx = w.end.x - w.start.x, dy = w.end.y - w.start.y;
          const len = getWallLength(w);
          const t = len > 0 ? ((pt.x - w.start.x) * dx + (pt.y - w.start.y) * dy) / (len * len) : 0;
          if (t > 0.01 && t < 0.99) pts.push({ t, pt });
        }
      }
    }
    const seen = new Set<string>();
    const uniq = pts.filter((p) => { const k = pointKey(p.pt); if (seen.has(k)) return false; seen.add(k); return true; });
    uniq.sort((a, b) => a.t - b.t);
    for (let i = 0; i < uniq.length - 1; i++) splitWalls.push({ start: uniq[i].pt, end: uniq[i + 1].pt });
  }

  // 2. Build adjacency graph
  const adj = new Map<string, string[]>();
  const pointMap = new Map<string, Point2D>();
  for (const seg of splitWalls) {
    const sk = pointKey(seg.start), ek = pointKey(seg.end);
    pointMap.set(sk, seg.start); pointMap.set(ek, seg.end);
    if (!adj.has(sk)) adj.set(sk, []); if (!adj.has(ek)) adj.set(ek, []);
    if (!adj.get(sk)!.includes(ek)) adj.get(sk)!.push(ek);
    if (!adj.get(ek)!.includes(sk)) adj.get(ek)!.push(sk);
  }

  // 3. Find all simple cycles (faces) using DFS
  const foundCycles = new Set<string>();
  const rooms: DetectedRoom[] = [];

  function dfs(current: string, start: string, path: string[], depth: number) {
    if (depth > 20) return;
    const neighbors = adj.get(current) || [];
    for (const next of neighbors) {
      if (next === start && path.length >= 3) {
        const cycle = [start, ...path];
        const norm = normalizeCycle(cycle);
        if (!foundCycles.has(norm)) {
          foundCycles.add(norm);
          const poly = cycle.map((k) => pointMap.get(k)!);
          const area = polygonArea(poly);
          if (area > 0.3) {
            const id = stableRoomId(poly);
            let cx = 0, cy = 0;
            for (const p of poly) { cx += p.x; cy += p.y; }
            rooms.push({ id, name: '', polygon: poly, centroid: { x: cx / poly.length, y: cy / poly.length }, area });
          }
        }
      } else if (!path.includes(next)) {
        dfs(next, start, [...path, next], depth + 1);
      }
    }
  }

  for (const [start] of adj) {
    dfs(start, start, [], 0);
  }

  if (rooms.length === 0) return [];

  // 4. Remove outer boundary (largest cycle that contains the most other centroids)
  rooms.sort((a, b) => b.area - a.area);
  let outerIdx = -1, maxContained = -1;
  for (let i = 0; i < rooms.length; i++) {
    let contained = 0;
    for (let j = 0; j < rooms.length; j++) {
      if (i !== j && pointInPoly(rooms[j].centroid, rooms[i].polygon)) contained++;
    }
    if (contained > maxContained) { maxContained = contained; outerIdx = i; }
  }
  if (outerIdx >= 0 && maxContained > 0) {
    rooms.splice(outerIdx, 1);
  }

  // 5. Filter: remove rooms that are inside other rooms
  rooms.sort((a, b) => b.area - a.area);
  const filtered: DetectedRoom[] = [];
  for (const room of rooms) {
    let insideAnother = false;
    for (const larger of filtered) {
      if (pointInPoly(room.centroid, larger.polygon)) { insideAnother = true; break; }
    }
    if (!insideAnother) filtered.push(room);
  }

  return filtered;
}

function normalizeCycle(cycle: string[]): string {
  const n = cycle.length;
  if (n === 0) return '';
  const d = [...cycle, ...cycle];
  let best = d.slice(0, n).join('|');
  for (let i = 1; i < n; i++) { const r = d.slice(i, i + n).join('|'); if (r < best) best = r; }
  const rev = [...cycle].reverse();
  const rd = [...rev, ...rev];
  for (let i = 0; i < n; i++) { const r = rd.slice(i, i + n).join('|'); if (r < best) best = r; }
  return best;
}

export function polygonArea(poly: Point2D[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) { const j = (i + 1) % poly.length; a += poly[i].x * poly[j].y - poly[j].x * poly[i].y; }
  return Math.abs(a) / 2;
}

/** Create a closed room polygon from a set of selected walls.
 *  Simple greedy trace — handles T-junctions by preferring unused walls.
 *  Returns null if walls don't form a clean closed loop. */
export function createRoomFromWalls(selectedWalls: Wall[]): { polygon: Point2D[]; centroid: Point2D; area: number } | null {
  if (selectedWalls.length < 3) return null;

  // Build point-to-walls adjacency
  const pointMap = new Map<string, { x: number; y: number; walls: Wall[] }>();
  for (const w of selectedWalls) {
    for (const pt of [w.start, w.end]) {
      const key = `${pt.x.toFixed(4)},${pt.y.toFixed(4)}`;
      const entry = pointMap.get(key);
      if (!entry) {
        pointMap.set(key, { x: pt.x, y: pt.y, walls: [w] });
      } else {
        entry.walls.push(w);
      }
    }
  }

  // For each wall try both directions
  for (const startWall of selectedWalls) {
    for (const startPt of [startWall.start, startWall.end]) {
      const used = new Set<string>();
      const polygon: Point2D[] = [];
      let currentWall = startWall;
      let currentPt = startPt;

      for (let step = 0; step < selectedWalls.length * 2; step++) {
        polygon.push({ x: currentPt.x, y: currentPt.y });
        used.add(currentWall.id);

        const nextPt = distance(currentPt, currentWall.start) < 0.001 ? currentWall.end : currentWall.start;
        const key = `${nextPt.x.toFixed(4)},${nextPt.y.toFixed(4)}`;
        const entry = pointMap.get(key);
        if (!entry) break;

        // At T-junction: try unused walls first, then fall back to any
        const candidates = entry.walls.filter((w) => w.id !== currentWall.id);
        let nextWall = candidates.find((w) => !used.has(w.id));

        // If no unused candidate, check if we can close the loop
        if (!nextWall) {
          // Check if nextPt equals startPt (loop closed)
          if (Math.hypot(nextPt.x - startPt.x, nextPt.y - startPt.y) < 0.001 && used.size === selectedWalls.length) {
            break;
          }
          break; // dead end
        }

        // If all candidates are used but we're not at start, dead end
        if (used.has(nextWall.id) && used.size < selectedWalls.length) break;

        currentWall = nextWall;
        currentPt = nextPt;
      }

      // Validate
      if (used.size === selectedWalls.length && polygon.length >= 3) {
        const area = polygonArea(polygon);
        if (area >= 0.01) {
          let cx = 0, cy = 0;
          for (const p of polygon) { cx += p.x; cy += p.y; }
          cx /= polygon.length;
          cy /= polygon.length;
          return { polygon: [...polygon], centroid: { x: cx, y: cy }, area };
        }
      }
    }
  }

  return null;
}

export function drawSocketSymbol(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, isSelected: boolean, socketType: string = 'single') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const s = size;
  const color = isSelected ? '#E8923C' : '#D32F2F'; // Red for sockets

  if (socketType === 'internet') {
    // ── RJ45: orange, rounded rect with 8 pins + notch ──
    const lanColor = isSelected ? '#E8923C' : '#FF9800'; // Orange for LAN
    ctx.strokeStyle = lanColor;
    ctx.lineWidth = 2;
    // Line to wall
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9);
    ctx.lineTo(0, -s * 1.8);
    ctx.stroke();
    // Outer rounded rectangle
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-s * 0.9, -s * 0.9, s * 1.8, s * 1.8, s * 0.2);
    ctx.fill();
    ctx.stroke();
    // Inner rectangle
    ctx.beginPath();
    ctx.moveTo(-s * 0.65, -s * 0.65);
    ctx.lineTo(s * 0.65, -s * 0.65);
    ctx.lineTo(s * 0.65, s * 0.15);
    ctx.lineTo(s * 0.35, s * 0.15);
    ctx.lineTo(s * 0.35, s * 0.45);
    ctx.lineTo(-s * 0.35, s * 0.45);
    ctx.lineTo(-s * 0.35, s * 0.15);
    ctx.lineTo(-s * 0.65, s * 0.15);
    ctx.closePath();
    ctx.stroke();
    // 8 pins
    ctx.fillStyle = lanColor;
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(-s * 0.5 + i * s * 0.14, -s * 0.5, s * 0.08, s * 0.4);
    }
    ctx.restore();
    return;
  }

  if (socketType === 'tv') {
    // ── TV Coaxial: 180° rotated ──
    const tvColor = isSelected ? '#E8923C' : '#4CAF50';
    ctx.strokeStyle = tvColor;
    ctx.lineWidth = 2.5;
    // Vertical line DOWN offset from wall
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3 + s * 0.5);
    ctx.lineTo(0, s * 1.3 + s * 0.5);
    ctx.stroke();
    // Horizontal crossbar
    const hw = s * 0.6;
    ctx.beginPath();
    ctx.moveTo(-hw, s * 0.3 + s * 0.5);
    ctx.lineTo(hw, s * 0.3 + s * 0.5);
    ctx.stroke();
    // Two vertical legs going UP (into wall)
    const lh = s * 0.6;
    ctx.beginPath();
    ctx.moveTo(-hw, s * 0.3 + s * 0.5);
    ctx.lineTo(-hw, s * 0.3 + s * 0.5 - lh);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hw, s * 0.3 + s * 0.5);
    ctx.lineTo(hw, s * 0.3 + s * 0.5 - lh);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // ── Standard socket: ČSN norma (11-13-01) — 180° rotated ──
  // Arcs at wall (top) → vertical down → horizontal into room
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;

  // Determine arc count
  let arcCount = 1;
  if (socketType === 'double') arcCount = 2;
  else if (socketType === 'triple') arcCount = 3;
  else if (socketType === 'quad') arcCount = 4;

  // Draw arcs stacked vertically at TOP (near wall), opening UP toward wall
  const arcRadius = s * 0.35;
  const arcSpacing = arcRadius * 1.8;
  const topY = -s * 0.2;
  for (let i = 0; i < arcCount; i++) {
    const cy = topY - i * arcSpacing;
    ctx.beginPath();
    ctx.arc(0, cy, arcRadius, 0, Math.PI); // opens DOWN (flipped 180°)
    ctx.stroke();
  }

  // Vertical line going DOWN from bottom of last arc into room
  const lastArcY = topY - (arcCount - 1) * arcSpacing;
  ctx.beginPath();
  ctx.moveTo(0, lastArcY + arcRadius); // bottom of arc
  ctx.lineTo(0, s * 1.0);
  ctx.stroke();

  // Horizontal line going into room (right)
  ctx.beginPath();
  ctx.moveTo(0, s * 1.0);
  ctx.lineTo(s * 1.2, s * 1.0);
  ctx.stroke();

  ctx.restore();
}

export function drawSwitchSymbol(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, isSelected: boolean, switchType: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const s = size;
  const swColor = isSelected ? '#E8923C' : '#1976D2'; // Blue for switches (light circuits)

  // Square body with rounded corners
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-s, -s * 1.2, s * 2, s * 2.4);
  ctx.strokeStyle = swColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-s, -s * 1.2, s * 2, s * 2.4);
  
  // Rockers based on switch type
  ctx.strokeStyle = swColor;
  ctx.lineWidth = 2;
  if (switchType === 'type5') {
    // Two rockers (serial switch ČSN)
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.8); ctx.lineTo(-s * 0.3, s * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.8); ctx.lineTo(s * 0.3, s * 0.8); ctx.stroke();
    // Center line
    ctx.strokeStyle = isSelected ? '#FFF' : '#8A8580';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, s * 0.5); ctx.stroke();
  } else if (switchType === 'type6') {
    // Střídavý - cross pattern
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.5); ctx.lineTo(s * 0.5, s * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.5); ctx.lineTo(-s * 0.5, s * 0.5); ctx.stroke();
  } else if (switchType === 'type7') {
    // Křížový - two parallel lines
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.8); ctx.lineTo(-s * 0.3, s * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.8); ctx.lineTo(s * 0.3, s * 0.8); ctx.stroke();
  } else if (switchType === 'bell') {
    // Bell - small circle with clapper line
    ctx.beginPath();
    ctx.arc(0, -s * 0.2, s * 0.5, Math.PI, 0);
    ctx.stroke();
    // Clapper line
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.2);
    ctx.lineTo(0, s * 0.6);
    ctx.stroke();
    // Small clapper ball
    ctx.beginPath();
    ctx.arc(0, s * 0.6, s * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? '#FFF' : '#2D2D2D';
    ctx.fill();
  } else {
    // Single rocker
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.8); ctx.stroke();
  }
  ctx.restore();
}

export function drawLightSymbol(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isSelected: boolean, lightType: string = 'led') {
  const s = size;

  if (lightType === 'fan') {
    // Fan / ventilator symbol
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? '#E8923C' : '#E0E0E0';
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#E8923C' : '#8A8580';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 3 fan blades
    ctx.fillStyle = isSelected ? '#FFF' : '#6B6860';
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const bx = x + Math.cos(angle) * s * 0.55;
      const by = y + Math.sin(angle) * s * 0.55;
      ctx.beginPath();
      ctx.ellipse(bx, by, s * 0.35, s * 0.15, angle + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Center hub
    ctx.beginPath();
    ctx.arc(x, y, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? '#E8923C' : '#8A8580';
    ctx.fill();
    return;
  }

  // Light: circle with cross (IEC symbol) — blue for lights
  const lightColor = isSelected ? '#E8923C' : '#1976D2';
  ctx.beginPath();
  ctx.arc(x, y, s, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = lightColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  
  // Inner cross (X) for light
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y - s * 0.5); ctx.lineTo(x + s * 0.5, y + s * 0.5);
  ctx.moveTo(x + s * 0.5, y - s * 0.5); ctx.lineTo(x - s * 0.5, y + s * 0.5);
  ctx.strokeStyle = lightColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

// ── Cable drawing ──

export function drawCableLine(ctx: CanvasRenderingContext2D, points: Array<{x: number, y: number}>, color: string, isDashed: boolean) {
  if (points.length < 2) return;
  
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  if (isDashed) {
    ctx.setLineDash([8, 4]);
  }
  
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
  
  // Draw connection points
  ctx.fillStyle = color;
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  
  ctx.restore();
}

export function drawPhaseLabel(ctx: CanvasRenderingContext2D, x: number, y: number, phase: string, isSocket: boolean) {
  const label = phase || 'L1';
  const color = isSocket ? '#4A90D9' : '#C44D3E'; // Blue for sockets, red for lights
  
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(label, x, y + 8);
  ctx.restore();
}
