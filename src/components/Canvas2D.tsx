import { useRef, useEffect, useCallback, useState } from 'react';
import type { Point2D } from '@/types';
import { useStore } from '@/store/useStore';
import {
  snapToGrid, distance, isPointNearWall, projectPointOnWall,
  findWallAtPoint, getWallLength, formatDimension, generateId,
  magnetSnapToWallEndpoints, magnetSnapToAxis,
  getWallSegments,
  drawSocketSymbol, drawSwitchSymbol, drawLightSymbol,
  generateCablePath, determineSide, pointToPolylineDistance,
} from '@/lib/utils';

// Helper to find any device by ID across all collections
function findDeviceById(id: string, project: any): { x: number, y: number } | null {
  const socket = project.sockets.find((s: any) => s.id === id);
  if (socket) return socket.position;
  const sw = project.switches.find((s: any) => s.id === id);
  if (sw) return sw.position;
  const light = project.lights.find((l: any) => l.id === id);
  if (light) return light.position;
  const dist = project.distributors.find((d: any) => d.id === id);
  if (dist) return dist.position;
  return null;
}

function getSnappedDevicePosition(wp: Point2D, wall: any, project: any): Point2D {
  let pw = projectPointOnWall(wp, wall);
  const wallLen = Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y);
  if (wallLen === 0) return pw;

  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const t = ((pw.x - wall.start.x) * dx + (pw.y - wall.start.y) * dy) / (wallLen * wallLen);
  let posM = t * wallLen;

  let snapped = false;

  // Check doors
  const doorsOnWall = project.doors.filter((d: any) => d.wallId === wall.id);
  for (const door of doorsOnWall) {
    const doorStart = door.position;
    const doorEnd = door.position + (door.width / 100);

    const targets = [
      doorStart - 0.10,
      doorStart - 0.20,
      doorEnd + 0.10,
      doorEnd + 0.20
    ];

    for (const target of targets) {
      if (Math.abs(posM - target) < 0.12) {
        posM = target;
        snapped = true;
        break;
      }
    }
    if (snapped) break;
  }

  // Check windows
  if (!snapped && project.windows) {
    const windowsOnWall = project.windows.filter((win: any) => win.wallId === wall.id);
    for (const win of windowsOnWall) {
      const winStart = win.position;
      const winEnd = win.position + (win.width / 100);

      const targets = [
        winStart - 0.10,
        winStart - 0.20,
        winEnd + 0.10,
        winEnd + 0.20
      ];

      for (const target of targets) {
        if (Math.abs(posM - target) < 0.12) {
          posM = target;
          snapped = true;
          break;
        }
      }
      if (snapped) break;
    }
  }

  posM = Math.max(0, Math.min(posM, wallLen));
  return {
    x: wall.start.x + dx * (posM / wallLen),
    y: wall.start.y + dy * (posM / wallLen)
  };
}

// ── coordinate transforms ──
function s2w(s: { x: number; y: number }, view: View, cw: number, ch: number): { x: number; y: number } {
  return { x: (s.x - cw / 2 - view.offsetX) / view.scale, y: (s.y - ch / 2 - view.offsetY) / view.scale };
}
function w2s(w: { x: number; y: number }, view: View, cw: number, ch: number): { x: number; y: number } {
  return { x: w.x * view.scale + cw / 2 + view.offsetX, y: w.y * view.scale + ch / 2 + view.offsetY };
}
interface View { scale: number; offsetX: number; offsetY: number; }


export interface DrawProjectOptions {
  ctx: CanvasRenderingContext2D;
  project: any;
  size: { w: number; h: number };
  view: { scale: number; offsetX: number; offsetY: number };
  selectedIds?: string[];
  showCleanView?: boolean;
  mouseWorld?: { x: number; y: number };
  activeTool?: string;
  activeDoorType?: string;
  cableStartId?: string | null;
  drawState?: { phase: 'idle' | 'drawing-wall'; start: { x: number; y: number } | null; cur: { x: number; y: number } | null };
  paintStroke?: { points: Point2D[]; color: string; width: number } | null;
  bgImage?: HTMLImageElement | null;
  printLayerId?: string;
  isPrinting?: boolean;
}

export function renderProjectToCanvas(options: DrawProjectOptions) {
  const {
    ctx,
    project,
    size,
    view: v,
    selectedIds = [],
    showCleanView = false,
    mouseWorld = { x: 0, y: 0 },
    activeTool,
    activeDoorType,
    cableStartId,
    drawState = { phase: 'idle', start: null, cur: null },
    paintStroke = null,
    bgImage = null,
    printLayerId,
    isPrinting = false,
  } = options;

  const cw = size.w;
  const ch = size.h;
  const isDark = isPrinting ? false : project.settings.canvasDarkMode;
  const showLabels = project.settings.showLabels !== false;
  const thickCables = project.settings.thickCables === true;
  const GRID_CM = project.settings.gridSize;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = isDark ? '#262626' : '#F8F7F2'; ctx.fillRect(0, 0, cw, ch);

  // Background image
  const bg = project.backgroundImage;
  if (bg && bgImage && bgImage.complete) {
    ctx.save(); ctx.globalAlpha = bg.opacity;
    ctx.drawImage(bgImage, cw / 2 + bg.offsetX, ch / 2 + bg.offsetY, bgImage.naturalWidth * bg.scale, bgImage.naturalHeight * bg.scale);
    ctx.restore();
  }

  // Grid
  if (project.settings.showGrid) {
    const g = GRID_CM / 100;
    const startX = Math.floor(s2w({ x: 0, y: 0 }, v, cw, ch).x / g) * g;
    const startY = Math.floor(s2w({ x: 0, y: 0 }, v, cw, ch).y / g) * g;
    const endX = s2w({ x: cw, y: 0 }, v, cw, ch).x;
    const endY = s2w({ x: 0, y: ch }, v, cw, ch).y;
    ctx.strokeStyle = isDark ? '#2D2D2D' : '#D4CFC3'; ctx.lineWidth = 0.5;
    for (let x = startX; x <= endX; x += g) { const sx = w2s({ x, y: 0 }, v, cw, ch).x; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, ch); ctx.stroke(); }
    for (let y = startY; y <= endY; y += g) { const sy = w2s({ x: 0, y }, v, cw, ch).y; ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(cw, sy); ctx.stroke(); }
    // Major grid (1m)
    ctx.strokeStyle = isDark ? '#3D3D3D' : '#C5C0B4'; ctx.lineWidth = 1;
    for (let x = Math.floor(startX); x <= Math.ceil(endX); x += 1) { const sx = w2s({ x, y: 0 }, v, cw, ch).x; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, ch); ctx.stroke(); }
    for (let y = Math.floor(startY); y <= Math.ceil(endY); y += 1) { const sy = w2s({ x: 0, y }, v, cw, ch).y; ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(cw, sy); ctx.stroke(); }
  }

  // Origin (skip if printing)
  if (!isPrinting) {
    const o = w2s({ x: 0, y: 0 }, v, cw, ch);
    ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(o.x - 8, o.y); ctx.lineTo(o.x + 8, o.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y - 8); ctx.lineTo(o.x, o.y + 8); ctx.stroke();
  }

  // Layer visibility helper
  const layerVis = new Map<string, boolean>();
  for (const l of project.layers) layerVis.set(l.id, l.visible);
  const isLayerVisible = (layerId: string | undefined, category: 'structure' | 'electrical') => {
    if (printLayerId !== undefined) {
      if (category === 'structure') return true;
      return (layerId || 'default') === printLayerId;
    }
    if (!layerId) return layerVis.get('default') !== false;
    return layerVis.get(layerId) !== false;
  };

  // ── WALLS (segmented with holes) ──
  if (!showCleanView) {
    const hoveredWall = findWallAtPoint(mouseWorld, project.walls, 0.25);
    project.walls.forEach(wall => {
      if (!isLayerVisible(wall.layerId, 'structure')) return;
      const a = w2s(wall.start, v, cw, ch); const b = w2s(wall.end, v, cw, ch);
      const isSel = isPrinting ? false : selectedIds.includes(wall.id); const isHov = hoveredWall?.id === wall.id;
      const ang = Math.atan2(b.y - a.y, b.x - a.x); const ww = (wall.width / 100) * v.scale; const hww = ww / 2;
      const px = -Math.sin(ang) * hww; const py = Math.cos(ang) * hww;
      const wlen = getWallLength(wall);
      const doorsOnWall = project.doors.filter(d => d.wallId === wall.id);
      const windowsOnWall = project.windows.filter(w => w.wallId === wall.id);
      const segments = getWallSegments(wall, doorsOnWall, windowsOnWall);

      for (const seg of segments) {
        const t1 = seg.x1 / wlen, t2 = seg.x2 / wlen;
        const sx = a.x + (b.x - a.x) * t1, sy = a.y + (b.y - a.y) * t1;
        const ex = a.x + (b.x - a.x) * t2, ey = a.y + (b.y - a.y) * t2;
        ctx.beginPath(); ctx.moveTo(sx + px, sy + py); ctx.lineTo(ex + px, ey + py); ctx.lineTo(ex - px, ey - py); ctx.lineTo(sx - px, sy - py); ctx.closePath();
        if (wall.type === 'partition') {
          ctx.fillStyle = isSel ? 'rgba(45,45,45,0.25)' : isHov ? 'rgba(184,179,171,0.4)' : 'rgba(184,179,171,0.2)';
          ctx.fill(); ctx.strokeStyle = isSel ? '#E8923C' : '#B8B3AB'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
        } else {
          ctx.fillStyle = isSel ? '#E8923C' : isHov ? '#6B6860' : '#8A8580';
          ctx.fill(); ctx.strokeStyle = isSel ? '#E8923C' : '#6B6860'; ctx.setLineDash([]); ctx.lineWidth = 1;
        }
        ctx.stroke(); ctx.setLineDash([]);
      }
      if (isSel) {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#E8923C'; ctx.font = 'bold 11px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText(formatDimension(wlen), (a.x + b.x) / 2, (a.y + b.y) / 2 - 6);
      }
    });

    // ── DOORS ──
    project.doors.forEach(door => {
      if (!isLayerVisible(door.layerId, 'structure')) return;
      const wall = project.walls.find(w => w.id === door.wallId); if (!wall) return;
      const a = w2s(wall.start, v, cw, ch); const b = w2s(wall.end, v, cw, ch);
      const ang = Math.atan2(b.y - a.y, b.x - a.x); const wlen = getWallLength(wall);
      const t = door.position / wlen;
      const x = a.x + (b.x - a.x) * t; const y = a.y + (b.y - a.y) * t;
      const dw = (door.width / 100) * v.scale;
      const isSel = isPrinting ? false : selectedIds.includes(door.id);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      if (isSel) { ctx.shadowColor = '#E8923C'; ctx.shadowBlur = 8; }

      if (door.type === 'double') {
        // DOUBLE DOORS — s = -1 (inward/up) or +1 (outward/down)
        const half = dw / 2;
        const s = door.doorSwing === 'outward' ? 1 : -1;
        ctx.strokeStyle = '#D4A03C'; ctx.lineWidth = 2;
        // Left door leaf
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(half, 0); ctx.stroke();
        // Right door leaf
        ctx.beginPath(); ctx.moveTo(half, 0); ctx.lineTo(dw, 0); ctx.stroke();
        // Left arc — opens up (s=-1) or down (s=+1)
        ctx.beginPath(); ctx.arc(0, 0, half, 0, s * (-Math.PI / 2), s > 0);
        ctx.lineWidth = 1.5; ctx.stroke();
        // Right arc — opens up (s=-1) or down (s=+1)
        ctx.beginPath(); ctx.arc(dw, 0, half, -Math.PI, s * (-Math.PI / 2), s < 0);
        ctx.lineWidth = 1.5; ctx.stroke();
        // Center meeting line
        ctx.beginPath(); ctx.moveTo(half, s * (-half)); ctx.lineTo(half, 3); ctx.lineWidth = 1.5; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
        // Left hinge mark
        ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(3, 3); ctx.lineWidth = 2; ctx.stroke();
        // Right hinge mark
        ctx.beginPath(); ctx.moveTo(dw - 3, -3); ctx.lineTo(dw + 3, 3); ctx.lineWidth = 2; ctx.stroke();
        // Label
        ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
        ctx.fillText('2k', half - 4, s * (-half) - s * 6);
      } else if (door.type === 'garage') {
        // GARAGE DOOR: overhead sectional door
        const sectH = Math.min(8, dw / 6); // section height
        ctx.strokeStyle = '#D4A03C'; ctx.lineWidth = 1.5;
        // Outer frame
        ctx.strokeRect(0, -3, dw, 6);
        // Horizontal sections
        for (let sy = -3 + sectH; sy < 3; sy += sectH) {
          ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(dw, sy); ctx.stroke();
        }
        // Vertical center line (guide rail)
        ctx.setLineDash([2, 2]);
        ctx.beginPath(); ctx.moveTo(dw / 2, -3); ctx.lineTo(dw / 2, 3); ctx.stroke();
        ctx.setLineDash([]);
        // Upward arrow (overhead opening direction)
        const cx = dw / 2;
        ctx.beginPath(); ctx.moveTo(cx, 8); ctx.lineTo(cx, -10); ctx.lineWidth = 2; ctx.stroke();
        // Arrow head pointing up
        ctx.beginPath(); ctx.moveTo(cx, -14); ctx.lineTo(cx - 5, -5); ctx.lineTo(cx + 5, -5); ctx.closePath(); ctx.fillStyle = '#D4A03C'; ctx.fill();
        // Label
        ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
        ctx.fillText('G', cx - 4, -18);
      } else if (door.type === 'left') {
        // LEFT door: hinges on LEFT, handle on RIGHT
        const s = door.doorSwing === 'outward' ? 1 : -1;
        ctx.strokeStyle = '#D4A03C'; ctx.lineWidth = 2;
        // Door leaf line from hinge toward handle
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dw, 0); ctx.stroke();
        // Arc: center at (0, 0), radius dw, from right going up/down
        if (s < 0) {
          // Inward: arc goes upward and right (counterclockwise)
          ctx.beginPath(); ctx.arc(0, 0, dw, 0, -Math.PI / 2, true);
          ctx.lineWidth = 1.5; ctx.stroke();
          // Arrow at top
          ctx.beginPath(); ctx.moveTo(0, -dw);
          ctx.lineTo(4, -dw - 3);
          ctx.lineTo(-2, -dw - 4);
          ctx.closePath();
          ctx.fillStyle = '#D4A03C'; ctx.fill();
          // Label above
          ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
          ctx.fillText('L', dw * 0.5, -dw - 6);
        } else {
          // Outward: arc goes downward and right (clockwise)
          ctx.beginPath(); ctx.arc(0, 0, dw, 0, Math.PI / 2, false);
          ctx.lineWidth = 1.5; ctx.stroke();
          // Arrow at bottom
          ctx.beginPath(); ctx.moveTo(0, dw);
          ctx.lineTo(4, dw + 3);
          ctx.lineTo(-2, dw + 4);
          ctx.closePath();
          ctx.fillStyle = '#D4A03C'; ctx.fill();
          // Label below
          ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
          ctx.fillText('L→', dw * 0.5, dw + 12);
        }
        // Hinge mark
        ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(3, 3); ctx.lineWidth = 2; ctx.stroke();
      } else {
        // RIGHT door: hinges on RIGHT, handle on LEFT
        const outward = door.doorSwing === 'outward';
        ctx.strokeStyle = '#D4A03C'; ctx.lineWidth = 2;
        // Door leaf line from hinge toward handle
        ctx.beginPath(); ctx.moveTo(dw, 0); ctx.lineTo(0, 0); ctx.stroke();
        if (outward) {
          // Outward: flip Y so arc goes downward
          ctx.save(); ctx.scale(1, -1);
          // Arc — center at (dw, 0), from top going left (CCW)
          ctx.beginPath(); ctx.arc(dw, 0, dw, -Math.PI / 2, -Math.PI, true);
          ctx.lineWidth = 1.5; ctx.stroke();
          // Arrow at end of arc (in flipped coords: top-left = (0, -dw) in flipped)
          const ax = 0, ay = -dw;
          ctx.beginPath(); ctx.moveTo(ax, ay);
          ctx.lineTo(ax - 4, ay - 3);
          ctx.lineTo(ax + 2, ay - 4);
          ctx.closePath();
          ctx.fillStyle = '#D4A03C'; ctx.fill();
          ctx.restore();
          // Label below (non-flipped)
          ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
          ctx.fillText('P→', dw * 0.5, dw + 12);
        } else {
          // Inward: arc goes upward and left (CCW from top)
          ctx.beginPath(); ctx.arc(dw, 0, dw, -Math.PI / 2, -Math.PI, true);
          ctx.lineWidth = 1.5; ctx.stroke();
          // Arrow at end of arc
          const ax = 0, ay = -dw;
          ctx.beginPath(); ctx.moveTo(ax, ay);
          ctx.lineTo(ax - 4, ay - 3);
          ctx.lineTo(ax + 2, ay - 4);
          ctx.closePath();
          ctx.fillStyle = '#D4A03C'; ctx.fill();
          // Label above
          ctx.fillStyle = '#D4A03C'; ctx.font = 'bold 8px sans-serif';
          ctx.fillText('P', dw * 0.5, -dw - 6);
        }
        // Hinge mark
        ctx.beginPath(); ctx.moveTo(dw - 3, -3); ctx.lineTo(dw + 3, 3); ctx.lineWidth = 2; ctx.stroke();
      }

      ctx.restore();
    });

    // ── WINDOWS ──
    project.windows.forEach(win => {
      if (!isLayerVisible(win.layerId, 'structure')) return;
      const wall = project.walls.find(w => w.id === win.wallId); if (!wall) return;
      const a = w2s(wall.start, v, cw, ch); const b = w2s(wall.end, v, cw, ch);
      const ang = Math.atan2(b.y - a.y, b.x - a.x); const wlen = getWallLength(wall);
      const t = win.position / wlen;
      const x = a.x + (b.x - a.x) * t; const y = a.y + (b.y - a.y) * t;
      const ww = (win.width / 100) * v.scale; const wh = (win.height / 100) * v.scale * 0.3;
      const isSel = isPrinting ? false : selectedIds.includes(win.id);
      
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      if (isSel) {
        ctx.shadowColor = '#E8923C';
        ctx.shadowBlur = 6;
        ctx.fillStyle = 'rgba(232, 146, 60, 0.4)';
        ctx.strokeStyle = '#E8923C';
        ctx.lineWidth = 3;
      } else {
        ctx.fillStyle = 'rgba(74, 144, 217, 0.3)';
        ctx.strokeStyle = '#4A90D9';
        ctx.lineWidth = 2;
      }
      ctx.fillRect(0, -wh / 2, ww, wh);
      ctx.strokeRect(0, -wh / 2, ww, wh);
      ctx.restore();
    });
  }

  // ── SOCKETS (IEC symbols) ──
  project.sockets.forEach(socket => {
    if (!isLayerVisible(socket.layerId, 'electrical')) return;
    const p = w2s(socket.position, v, cw, ch); const isSel = isPrinting ? false : selectedIds.includes(socket.id);
    const wall = project.walls.find(w => w.id === socket.wallId);
    const rot = wall ? Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x) + (socket.side === 'outside' ? 0 : Math.PI) : 0;

    // Offset socket to center of wall (half wall width inward)
    let drawPx = p.x, drawPy = p.y;
    if (wall) {
      const wdx = wall.end.x - wall.start.x;
      const wdy = wall.end.y - wall.start.y;
      const wlen = Math.sqrt(wdx * wdx + wdy * wdy) || 1;
      // Normal pointing inward (perpendicular, CCW)
      const nx = -wdy / wlen;
      const ny = wdx / wlen;
      const wallWidthM = (wall.width / 100); // cm to meters
      const offsetDir = socket.side === 'inside' ? 1 : -1;
      drawPx = w2s({
        x: socket.position.x + nx * wallWidthM * 0.5 * offsetDir,
        y: socket.position.y + ny * wallWidthM * 0.5 * offsetDir
      }, v, cw, ch).x;
      drawPy = w2s({
        x: socket.position.x + nx * wallWidthM * 0.5 * offsetDir,
        y: socket.position.y + ny * wallWidthM * 0.5 * offsetDir
      }, v, cw, ch).y;
    }

    // Draw IEC socket symbol (all types: single/double/triple/internet/tv)
    drawSocketSymbol(ctx, drawPx, drawPy, 13, rot, isSel, socket.socketType);

    // Direction arrow showing which room the socket faces
    if (wall && !showCleanView) {
      const wallAng = Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x);
      const arrowLen = 15;
      // inside = arrow points INTO room (CCW normal), outside = arrow points OUT (CW normal)
      const arrowAng = socket.side === 'inside' ? wallAng + Math.PI / 2 : wallAng - Math.PI / 2;
      const ax = drawPx + Math.cos(arrowAng) * arrowLen;
      const ay = drawPy + Math.sin(arrowAng) * arrowLen;
      ctx.beginPath();
      ctx.moveTo(drawPx, drawPy);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = isSel ? '#E8923C' : socket.side === 'inside' ? '#5B9A3D' : '#C44D3E';
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Arrow head
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.cos(arrowAng - 0.3) * 6, ay - Math.sin(arrowAng - 0.3) * 6);
      ctx.lineTo(ax - Math.cos(arrowAng + 0.3) * 6, ay - Math.sin(arrowAng + 0.3) * 6);
      ctx.closePath();
      ctx.fillStyle = isSel ? '#E8923C' : socket.side === 'inside' ? '#5B9A3D' : '#C44D3E';
      ctx.fill();
      // Side label
      if (isSel) {
        ctx.fillStyle = socket.side === 'inside' ? '#5B9A3D' : '#C44D3E';
        ctx.font = 'bold 9px "JetBrains Mono",monospace';
        ctx.textAlign = 'center';
        ctx.fillText(socket.side === 'inside' ? 'DOVNITŘ' : 'VEN', ax, ay - 5);
      }
    }

    if (showLabels && (isSel || showCleanView)) { ctx.fillStyle = isSel ? '#E8923C' : '#2D2D2D'; ctx.font = 'bold 10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(socket.label, p.x, p.y - 12); }
  });

  // ── SWITCHES (IEC symbols) ──
  project.switches.forEach(sw => {
    if (!isLayerVisible(sw.layerId, 'electrical')) return;
    const p = w2s(sw.position, v, cw, ch); const isSel = isPrinting ? false : selectedIds.includes(sw.id);
    const wall = project.walls.find(w => w.id === sw.wallId);
    const rot = wall ? Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x) + (sw.side === 'outside' ? 0 : Math.PI) : 0;
    drawSwitchSymbol(ctx, p.x, p.y, 7, rot, isSel, sw.switchType);

    // Direction arrow showing which room the switch faces
    if (wall && !showCleanView) {
      const wallAng = Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x);
      const arrowLen = 25;
      const arrowAng = sw.side === 'inside' ? wallAng + Math.PI / 2 : wallAng - Math.PI / 2;
      const ax = p.x + Math.cos(arrowAng) * arrowLen;
      const ay = p.y + Math.sin(arrowAng) * arrowLen;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = isSel ? '#E8923C' : sw.side === 'inside' ? '#5B9A3D' : '#C44D3E';
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Arrow head
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.cos(arrowAng - 0.3) * 6, ay - Math.sin(arrowAng - 0.3) * 6);
      ctx.lineTo(ax - Math.cos(arrowAng + 0.3) * 6, ay - Math.sin(arrowAng + 0.3) * 6);
      ctx.closePath();
      ctx.fillStyle = isSel ? '#E8923C' : sw.side === 'inside' ? '#5B9A3D' : '#C44D3E';
      ctx.fill();
      // Side label
      if (isSel) {
        ctx.fillStyle = sw.side === 'inside' ? '#5B9A3D' : '#C44D3E';
        ctx.font = 'bold 9px "JetBrains Mono",monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sw.side === 'inside' ? 'DOVNITŘ' : 'VEN', ax, ay - 5);
      }
    }

    if (showLabels && (isSel || showCleanView)) { ctx.fillStyle = isSel ? '#E8923C' : '#2D2D2D'; ctx.font = 'bold 10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(sw.label, p.x, p.y - 12); }
  });

  // ── LIGHTS (IEC symbols) ──
  project.lights.forEach(light => {
    if (!isLayerVisible(light.layerId, 'electrical')) return;
    const p = w2s(light.position, v, cw, ch); const isSel = isPrinting ? false : selectedIds.includes(light.id);
    if (showCleanView) {
      // Clean view: blue circle with cross (IEC light symbol)
      const r = 7;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill();
      ctx.strokeStyle = '#1976D2'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x - r * 0.5, p.y - r * 0.5); ctx.lineTo(p.x + r * 0.5, p.y + r * 0.5);
      ctx.moveTo(p.x + r * 0.5, p.y - r * 0.5); ctx.lineTo(p.x - r * 0.5, p.y + r * 0.5);
      ctx.strokeStyle = '#1976D2'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2D2D2D'; ctx.font = 'bold 10px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
      if (showLabels) ctx.fillText(`${light.label} ${light.power}W`, p.x, p.y - r - 6);
    } else {
      drawLightSymbol(ctx, p.x, p.y, isSel ? 9 : 8, isSel, light.lightType);
      if (isSel && showLabels) { ctx.fillStyle = '#E8923C'; ctx.font = 'bold 10px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(`${light.label} ${light.power}W`, p.x, p.y - 11); }
    }
  });

  // ── CABLES ──
  // Full view: wall-following dashed lines (hidden wiring under plaster)
  // Clean view: same wall-following paths, just with small offsets where cables overlap

  // Build per-cable world paths and collect all junction candidates
  const cableWorldPaths = new Map<string, Point2D[]>();
  for (const c of project.cables) {
    const start = findDeviceById(c.startDeviceId, project);
    const end = findDeviceById(c.endDeviceId, project);
    if (!start || !end) continue;
    cableWorldPaths.set(c.id, [start, ...(c.path || []), end]);
  }

  // ── JUNCTION DETECTION ──
  // Find points where cables intersect or share corners
  const junctions: { x: number; y: number; count: number }[] = [];
  const junctionMap = new Map<string, { x: number; y: number; count: number }>();

  if (showCleanView) {
    // L-routing: collect corner points of each cable's path
    for (const c of project.cables) {
      const start = findDeviceById(c.startDeviceId, project);
      const end = findDeviceById(c.endDeviceId, project);
      if (!start || !end) continue;
      const ssp = w2s(start, v, cw, ch);
      const eep = w2s(end, v, cw, ch);
      const dx = Math.abs(eep.x - ssp.x);
      const dy = Math.abs(eep.y - ssp.y);
      // The corner point of L-route
      let corner: { x: number; y: number };
      if (dx < 1 && dy < 1) continue; // no corner for short cables
      else if (dx > dy) corner = { x: eep.x, y: ssp.y };
      else corner = { x: ssp.x, y: eep.y };
      // Also count device endpoints
      for (const pt of [ssp, eep, corner]) {
        const key = `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        const existing = junctionMap.get(key);
        if (existing) existing.count++;
        else junctionMap.set(key, { x: pt.x, y: pt.y, count: 1 });
      }
    }
  } else {
    // Wall-following mode: junctions on shared path points
    for (const c of project.cables) {
      if (!c.path || c.path.length === 0) continue;
      for (const pt of c.path) {
        const spt = w2s(pt, v, cw, ch);
        const key = `${spt.x.toFixed(1)},${spt.y.toFixed(1)}`;
        const existing = junctionMap.get(key);
        if (existing) existing.count++;
        else junctionMap.set(key, { x: spt.x, y: spt.y, count: 1 });
      }
    }
  }
  for (const j of junctionMap.values()) {
    if (j.count >= 2) junctions.push(j);
  }

  // Offset pro paralelni kabely
  const cableOffsets = new Map<string, number>();
  const colorGroupMap = new Map<string, string[]>();
  for (const c of project.cables) {
    const sk = project.sockets.find(s => s.id === c.endDeviceId || s.id === c.startDeviceId);
    let color = 'red';
    if (sk?.socketType === 'internet') color = 'orange';
    else if (sk?.socketType === 'tv') color = 'green';
    else if (project.switches.some(sw => sw.id === c.endDeviceId || sw.id === c.startDeviceId) ||
      project.lights.some(l => l.id === c.endDeviceId || l.id === c.startDeviceId)) color = 'blue';
    if (!colorGroupMap.has(color)) colorGroupMap.set(color, []);
    colorGroupMap.get(color)!.push(c.id);
  }
  for (const [, ids] of colorGroupMap) {
    ids.sort();
    ids.forEach((id, idx) => {
      cableOffsets.set(id, (idx - (ids.length - 1) / 2) * 3.5);
    });
  }

  // Render all cables
  project.cables.forEach(cable => {
    if (!isLayerVisible(cable.layerId, 'electrical')) return;
    const startDevice = findDeviceById(cable.startDeviceId, project);
    const endDevice = findDeviceById(cable.endDeviceId, project);
    if (!startDevice || !endDevice) return;

    // Cable color by connected device type (dynamic)
    const cSock = project.sockets.find(s => s.id === cable.endDeviceId || s.id === cable.startDeviceId);
    const cSwitch = project.switches.find(sw => sw.id === cable.endDeviceId || sw.id === cable.startDeviceId);
    const cLight = project.lights.find(l => l.id === cable.endDeviceId || l.id === cable.startDeviceId);

    let cableColor = '#D32F2F'; // Red default
    if (cSock?.socketType === 'internet') cableColor = '#FF9800'; // Orange LAN
    else if (cSock?.socketType === 'tv') cableColor = '#4CAF50'; // Green TV
    else if (cSwitch || cLight) cableColor = '#1976D2'; // Blue for lights/switches

    let sPath: { x: number; y: number }[];

    if (showCleanView) {
      // L-routing: striktne pravouhle trasovani do svazku (ortogonalni)
      const off = cableOffsets.get(cable.id) ?? 0;
      const sp = w2s(startDevice, v, cw, ch);
      const ep = w2s(endDevice, v, cw, ch);

      const dx = Math.abs(ep.x - sp.x);
      const dy = Math.abs(ep.y - sp.y);

      let offX = 0, offY = 0;
      if (dx > dy) offY = off;
      else offX = off;

      if (dx < 1 && dy < 1) {
        sPath = [sp, ep];
      } else if (dx > dy) {
        // Hlavni tah je horizontalni
        sPath = [
          { x: sp.x, y: sp.y },
          { x: sp.x, y: sp.y + offY },
          { x: ep.x, y: sp.y + offY },
          { x: ep.x, y: ep.y }
        ];
      } else {
        // Hlavni tah je vertikalni
        sPath = [
          { x: sp.x, y: sp.y },
          { x: sp.x + offX, y: sp.y },
          { x: sp.x + offX, y: ep.y },
          { x: ep.x, y: ep.y }
        ];
      }
    } else {
      // Full view: wall-following path
      const pts = cableWorldPaths.get(cable.id);
      if (!pts || pts.length < 2) return;
      sPath = pts.map(pt => w2s(pt, v, cw, ch));
    }

    if (sPath.length < 2) return;

    ctx.save();
    ctx.strokeStyle = cableColor;
    ctx.lineWidth = thickCables ? (showCleanView ? 3 : 4) : (showCleanView ? 1.4 : 2);
    ctx.globalAlpha = showCleanView ? 0.85 : 1.0;
    ctx.setLineDash(showCleanView ? [] : [8, 4]);
    ctx.beginPath();
    ctx.moveTo(sPath[0].x, sPath[0].y);
    for (let i = 1; i < sPath.length; i++) ctx.lineTo(sPath[i].x, sPath[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1.0;

    // Label on longest horizontal segment (clean view)
    if (showCleanView) {
      let bestSeg = -1, bestLen = 0;
      for (let i = 0; i < sPath.length - 1; i++) {
        const isHoriz = Math.abs(sPath[i + 1].y - sPath[i].y) < 1;
        if (!isHoriz) continue;
        const len = Math.abs(sPath[i + 1].x - sPath[i].x);
        if (len > bestLen) { bestLen = len; bestSeg = i; }
      }
      if (bestSeg >= 0) {
        const mx = (sPath[bestSeg].x + sPath[bestSeg + 1].x) / 2;
        const my = (sPath[bestSeg].y + sPath[bestSeg + 1].y) / 2;
        const label = cable.cableType === 'UTP Cat 6' ? 'LAN' : cable.cableType;
        ctx.font = 'bold 7px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width;
        if (bestLen > tw + 4) {
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.beginPath();
          ctx.roundRect(mx - tw / 2 - 1, my - 9, tw + 2, 9, 2);
          ctx.fill();
          ctx.fillStyle = cableColor;
          ctx.textAlign = 'center';
          ctx.fillText(label, mx, my - 2);
        }
      }
    } else {
      const midIdx = Math.floor(sPath.length / 2);
      const midPt = sPath[midIdx];
      ctx.fillStyle = cableColor;
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(cable.cableType === 'UTP Cat 6' ? 'LAN' : cable.cableType, midPt.x, midPt.y - 5);
    }

    // Small endpoint dots
    ctx.fillStyle = cableColor;
    const r = showCleanView ? 2 : 3;
    ctx.beginPath(); ctx.arc(sPath[0].x, sPath[0].y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sPath[sPath.length - 1].x, sPath[sPath.length - 1].y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // ── DRAW JUNCTIONS (clean view only) ──
  if (showCleanView) {
    ctx.save();
    for (const j of junctions) {
      const sp = w2s({ x: j.x, y: j.y }, v, cw, ch);
      const radius = Math.min(3.5, 1.5 + j.count * 0.4); // bigger for more cables
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#2D2D2D';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, radius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF';
      ctx.fill();
    }
    ctx.restore();
  }
  // ── DISTRIBUTORS ──
  project.distributors.forEach(d => {
    if (!isLayerVisible(d.layerId, 'electrical')) return;
    const p = w2s(d.position, v, cw, ch); const isSel = isPrinting ? false : selectedIds.includes(d.id);
    const scaleMult = showCleanView ? 1.3 : 1; // Larger in clean view
    const ww = (30 / 100) * v.scale * scaleMult; const hh = (40 / 100) * v.scale * scaleMult;
    ctx.fillStyle = isSel ? '#E8923C' : '#E0E0D8'; ctx.fillRect(p.x - ww / 2, p.y - hh / 2, ww, hh);
    ctx.strokeStyle = isSel ? '#E8923C' : '#8A8580'; ctx.lineWidth = showCleanView ? 2 : 1.5; ctx.strokeRect(p.x - ww / 2, p.y - hh / 2, ww, hh);
    for (let i = 1; i < 3; i++) { const yy = p.y - hh / 2 + (hh / 3) * i; ctx.beginPath(); ctx.moveTo(p.x - ww / 2, yy); ctx.lineTo(p.x + ww / 2, yy); ctx.strokeStyle = '#8A8580'; ctx.lineWidth = 0.5; ctx.stroke(); }
    if (showLabels && (isSel || showCleanView)) { ctx.fillStyle = isSel ? '#E8923C' : '#2D2D2D'; ctx.font = `bold ${showCleanView ? 11 : 9}px "JetBrains Mono",monospace`; ctx.textAlign = 'center'; ctx.fillText(d.label, p.x, p.y + hh / 2 + 13); }
  });

  // ── ROOMS (manual) ──
  if (!showCleanView) {
    const roomColors = ['rgba(74,144,217,0.08)', 'rgba(91,154,61,0.08)', 'rgba(232,146,60,0.08)', 'rgba(200,80,192,0.08)'];
    project.rooms.forEach((room, idx) => {
      if (!isLayerVisible(room.layerId, 'structure')) return;
      if (!room.polygon || room.polygon.length < 3) return;
      const cp = w2s(room.centroid, v, cw, ch);
      const color = room.color || roomColors[idx % roomColors.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      const fp = w2s(room.polygon[0], v, cw, ch); ctx.moveTo(fp.x, fp.y);
      for (let i = 1; i < room.polygon.length; i++) { const pt = w2s(room.polygon[i], v, cw, ch); ctx.lineTo(pt.x, pt.y); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = room.color ? room.color.replace('0.08', '0.3') : roomColors[idx % roomColors.length].replace('0.08', '0.3');
      ctx.lineWidth = 1; ctx.stroke();
      const displayName = room.name?.trim() || `Místnost ${idx + 1}`;
      ctx.fillStyle = '#E8923C'; ctx.font = 'bold 13px "JetBrains Mono",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(displayName, cp.x, cp.y - 8);
      ctx.font = '10px "JetBrains Mono",sans-serif'; ctx.fillStyle = '#8A8580';
      ctx.fillText(`${room.area.toFixed(1)} m\u00B2`, cp.x, cp.y + 8);
    });
  }

  // ── SKETCHES (paint) ──
  if (!showCleanView) {
    (project.sketches || []).forEach(sketch => {
      if (!isLayerVisible(sketch.layerId, 'electrical')) return;
      if (sketch.points.length < 2) return;
      const isSel = isPrinting ? false : selectedIds.includes(sketch.id);
      ctx.beginPath();
      const fp = w2s(sketch.points[0], v, cw, ch); ctx.moveTo(fp.x, fp.y);
      for (let i = 1; i < sketch.points.length; i++) { const p = w2s(sketch.points[i], v, cw, ch); ctx.lineTo(p.x, p.y); }

      // Auto-invert white/black/charcoal colors depending on canvas theme (dark vs light/print)
      let drawColor = sketch.color;
      if (drawColor === '#E8E8E0' || drawColor === '#FFFFFF' || drawColor === '#000000' || drawColor === '#1A1A1A' || drawColor === '#2D2D2D') {
        drawColor = isDark ? '#E8E8E0' : '#2D2D2D';
      }
      ctx.strokeStyle = drawColor;

      ctx.lineWidth = isSel ? sketch.width + 2 : sketch.width;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (isSel) { ctx.shadowColor = '#E8923C'; ctx.shadowBlur = 6; }
      ctx.stroke();
      ctx.shadowBlur = 0;
    });
  }

  // ── PAINT PREVIEW (current stroke) ──
  if (!isPrinting && paintStroke && paintStroke.points.length >= 2) {
    ctx.beginPath();
    const pts = paintStroke.points;
    const fp = w2s(pts[0], v, cw, ch); ctx.moveTo(fp.x, fp.y);
    for (let i = 1; i < pts.length; i++) { const p = w2s(pts[i], v, cw, ch); ctx.lineTo(p.x, p.y); }

    // Auto-invert preview stroke color
    let drawColor = paintStroke.color;
    if (drawColor === '#E8E8E0' || drawColor === '#FFFFFF' || drawColor === '#000000' || drawColor === '#1A1A1A' || drawColor === '#2D2D2D') {
      drawColor = isDark ? '#E8E8E0' : '#2D2D2D';
    }
    ctx.strokeStyle = drawColor;

    ctx.lineWidth = paintStroke.width;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ── WALL PREVIEW ──
  if (!isPrinting && drawState.phase === 'drawing-wall' && drawState.start && drawState.cur) {
    const a = w2s(drawState.start, v, cw, ch); const b = w2s(drawState.cur, v, cw, ch);
    const isH = Math.abs(drawState.cur.y - drawState.start.y) < 0.01;
    const isV = Math.abs(drawState.cur.x - drawState.start.x) < 0.01;
    if (isH || isV) { ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 1; ctx.globalAlpha = 0.25; ctx.setLineDash([4, 4]); if (isH) { ctx.beginPath(); ctx.moveTo(0, a.y); ctx.lineTo(cw, a.y); ctx.stroke(); } if (isV) { ctx.beginPath(); ctx.moveTo(a.x, 0); ctx.lineTo(a.x, ch); ctx.stroke(); } ctx.setLineDash([]); ctx.globalAlpha = 1; }
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#E8923C'; ctx.font = 'bold 12px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillText(formatDimension(distance(drawState.start, drawState.cur)), (a.x + b.x) / 2, (a.y + b.y) / 2 - 10);
    ctx.beginPath(); ctx.arc(a.x, a.y, 5, 0, Math.PI * 2); ctx.fillStyle = '#E8923C'; ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fillStyle = '#F5A623'; ctx.fill();
  }

  // ── CABLE PREVIEW ──
  if (!isPrinting && cableStartId) {
    const startPos = findDeviceById(cableStartId, project);
    if (startPos) {
      const sp = w2s(startPos, v, cw, ch);
      const mp = w2s(mouseWorld, v, cw, ch);
      // Highlight start device
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(91,154,61,0.25)'; ctx.fill();
      ctx.strokeStyle = '#5B9A3D'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      // Line to cursor
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(mp.x, mp.y);
      ctx.strokeStyle = '#5B9A3D'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#5B9A3D'; ctx.font = '10px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
      ctx.fillText('Klikněte na cílové zařízení', (sp.x + mp.x) / 2, (sp.y + mp.y) / 2 - 6);
    }
  }

  // ── DOOR/WINDOW PREVIEW ──
  if (!isPrinting && (activeTool === 'door' || activeTool === 'window')) {
    const w = findWallAtPoint(mouseWorld, project.walls, 0.4);
    if (w) {
      const pw = projectPointOnWall(mouseWorld, w);
      const sp = w2s(pw, v, cw, ch);
      const wallAngle = Math.atan2(w.end.y - w.start.y, w.end.x - w.start.x);

      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(wallAngle);

      const itemWidth = activeTool === 'door' ? (activeDoorType === 'double' ? 150 : activeDoorType === 'garage' ? 200 : 90) : 100;
      const wS = (itemWidth / 100) * v.scale;
      const wallWS = (w.width / 100) * v.scale;

      ctx.fillStyle = 'rgba(232,146,60,0.2)';
      ctx.strokeStyle = '#E8923C';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 2]);
      // Center it horizontally
      ctx.fillRect(-wS / 2, -wallWS / 2, wS, wallWS);
      ctx.strokeRect(-wS / 2, -wallWS / 2, wS, wallWS);

      // Add a small center mark
      ctx.beginPath();
      ctx.moveTo(0, -wallWS); ctx.lineTo(0, wallWS);
      ctx.stroke();

      ctx.restore();
    }
  }

  // ── SOCKET / SWITCH / LIGHT / DISTRIBUTOR PLACEMENT PREVIEW & SNAPPING GUIDE ──
  if (!isPrinting && (activeTool === 'socket' || activeTool === 'switch' || activeTool === 'light' || activeTool === 'distributor')) {
    if (activeTool === 'socket' || activeTool === 'switch') {
      const w = findWallAtPoint(mouseWorld, project.walls, 0.4);
      if (w) {
        let pw = projectPointOnWall(mouseWorld, w);
        const wallLen = Math.hypot(w.end.x - w.start.x, w.end.y - w.start.y);
        
        const dx = w.end.x - w.start.x;
        const dy = w.end.y - w.start.y;
        const t = ((pw.x - w.start.x) * dx + (pw.y - w.start.y) * dy) / (wallLen * wallLen);
        let posM = t * wallLen;
        
        let snapped = false;
        let snapLabel = '';
        let snapCenterM = 0;
        
        // Check doors on this wall
        const doorsOnWall = project.doors.filter(d => d.wallId === w.id);
        for (const door of doorsOnWall) {
          const doorStart = door.position;
          const doorEnd = door.position + (door.width / 100);
          
          const targets = [
            { pos: doorStart - 0.10, label: '10 cm', side: 'left' },
            { pos: doorStart - 0.20, label: '20 cm', side: 'left' },
            { pos: doorEnd + 0.10, label: '10 cm', side: 'right' },
            { pos: doorEnd + 0.20, label: '20 cm', side: 'right' }
          ];
          
          for (const target of targets) {
            if (Math.abs(posM - target.pos) < 0.12) {
              posM = target.pos;
              snapped = true;
              snapLabel = `${target.label} (Dveře)`;
              snapCenterM = target.side === 'left' ? doorStart : doorEnd;
              break;
            }
          }
          if (snapped) break;
        }
        
        // Check windows on this wall
        if (!snapped && project.windows) {
          const windowsOnWall = project.windows.filter(win => win.wallId === w.id);
          for (const win of windowsOnWall) {
            const winStart = win.position;
            const winEnd = win.position + (win.width / 100);
            
            const targets = [
              { pos: winStart - 0.10, label: '10 cm', side: 'left' },
              { pos: winStart - 0.20, label: '20 cm', side: 'left' },
              { pos: winEnd + 0.10, label: '10 cm', side: 'right' },
              { pos: winEnd + 0.20, label: '20 cm', side: 'right' }
            ];
            
            for (const target of targets) {
              if (Math.abs(posM - target.pos) < 0.12) {
                posM = target.pos;
                snapped = true;
                snapLabel = `${target.label} (Okno)`;
                snapCenterM = target.side === 'left' ? winStart : winEnd;
                break;
              }
            }
            if (snapped) break;
          }
        }
        
        posM = Math.max(0, Math.min(posM, wallLen));
        const nt = posM / wallLen;
        pw = {
          x: w.start.x + dx * nt,
          y: w.start.y + dy * nt
        };
        
        const sp = w2s(pw, v, cw, ch);
        const wallAngle = Math.atan2(dy, dx);
        
        if (snapped) {
          ctx.save();
          // Draw dashed guide line between door/window frame edge and snap position
          const edgePt = {
            x: w.start.x + dx * (snapCenterM / wallLen),
            y: w.start.y + dy * (snapCenterM / wallLen)
          };
          const edgePx = w2s(edgePt, v, cw, ch);
          
          ctx.beginPath();
          ctx.moveTo(edgePx.x, edgePx.y);
          ctx.lineTo(sp.x, sp.y);
          ctx.strokeStyle = '#E8923C';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
          
          // Draw snapping indicator dot
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(232,146,60,0.8)';
          ctx.fill();
          
          // Distance badge
          ctx.fillStyle = '#E8923C';
          ctx.font = 'bold 9px "JetBrains Mono", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(snapLabel, sp.x, sp.y - 18);
          ctx.restore();
        }
        
        // Draw the semi-transparent device preview symbol on the wall
        ctx.save();
        ctx.translate(sp.x, sp.y);
        const rot = wallAngle + Math.PI; // default facing direction
        ctx.globalAlpha = 0.45; // semi-transparent
        if (activeTool === 'socket') {
          drawSocketSymbol(ctx, 0, 0, 13, rot, false, 'double');
        } else if (activeTool === 'switch') {
          drawSwitchSymbol(ctx, 0, 0, 7, rot, false, 'type1');
        }
        ctx.restore();
      }
    } else if (activeTool === 'light') {
      const sp = w2s(mouseWorld, v, cw, ch);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.globalAlpha = 0.45; // semi-transparent
      drawLightSymbol(ctx, 0, 0, 8, false, 'led');
      ctx.restore();
    } else if (activeTool === 'distributor') {
      const sp = w2s(mouseWorld, v, cw, ch);
      const ww = (30 / 100) * v.scale;
      const hh = (40 / 100) * v.scale;
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#E0E0D8';
      ctx.fillRect(sp.x - ww / 2, sp.y - hh / 2, ww, hh);
      ctx.strokeStyle = '#8A8580';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sp.x - ww / 2, sp.y - hh / 2, ww, hh);
      for (let i = 1; i < 3; i++) {
        const yy = sp.y - hh / 2 + (hh / 3) * i;
        ctx.beginPath();
        ctx.moveTo(sp.x - ww / 2, yy);
        ctx.lineTo(sp.x + ww / 2, yy);
        ctx.strokeStyle = '#8A8580';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ── SNAP INDICATOR ──
  if (!isPrinting && drawState.phase === 'idle' && activeTool === 'wall') {
    const p = w2s(mouseWorld, v, cw, ch); let snapped = false;
    for (const wall of project.walls) {
      const ps = w2s(wall.start, v, cw, ch); const pe = w2s(wall.end, v, cw, ch);
      if (Math.hypot(p.x - ps.x, p.y - ps.y) < 0.3 * v.scale || Math.hypot(p.x - pe.x, p.y - pe.y) < 0.3 * v.scale) { snapped = true; break; }
    }
    if (snapped) { ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(232,146,60,0.15)'; ctx.fill(); ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 2; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.strokeStyle = '#E8923C'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]); }
  }


}

export function PrintPageCanvas({ project, layerId }: { project: any; layerId?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cw = 1200;
    const ch = 800;

    let bgImage: HTMLImageElement | null = null;
    if (project.backgroundImage?.dataUrl) {
      const img = new Image();
      img.onload = () => {
        bgImage = img;
        draw();
      };
      img.src = project.backgroundImage.dataUrl;
    } else {
      draw();
    }

    function draw() {
      let minX = Infinity, maxX = -Infinity;
      let minY = Infinity, maxY = -Infinity;

      project.walls.forEach((w) => {
        minX = Math.min(minX, w.start.x, w.end.x);
        maxX = Math.max(maxX, w.start.x, w.end.x);
        minY = Math.min(minY, w.start.y, w.end.y);
        maxY = Math.max(maxY, w.start.y, w.end.y);
      });

      project.sockets.forEach((s) => {
        minX = Math.min(minX, s.position.x);
        maxX = Math.max(maxX, s.position.x);
        minY = Math.min(minY, s.position.y);
        maxY = Math.max(maxY, s.position.y);
      });

      project.switches.forEach((sw) => {
        minX = Math.min(minX, sw.position.x);
        maxX = Math.max(maxX, sw.position.x);
        minY = Math.min(minY, sw.position.y);
        maxY = Math.max(maxY, sw.position.y);
      });

      project.lights.forEach((l) => {
        minX = Math.min(minX, l.position.x);
        maxX = Math.max(maxX, l.position.x);
        minY = Math.min(minY, l.position.y);
        maxY = Math.max(maxY, l.position.y);
      });

      project.distributors.forEach((d) => {
        minX = Math.min(minX, d.position.x);
        maxX = Math.max(maxX, d.position.x);
        minY = Math.min(minY, d.position.y);
        maxY = Math.max(maxY, d.position.y);
      });

      if (minX === Infinity) {
        minX = -10; maxX = 10;
        minY = -8; maxY = 8;
      }

      const wWidth = maxX - minX || 1;
      const wHeight = maxY - minY || 1;
      minX -= wWidth * 0.1;
      maxX += wWidth * 0.1;
      minY -= wHeight * 0.1;
      maxY += wHeight * 0.1;

      const worldW = maxX - minX;
      const worldH = maxY - minY;

      const scaleX = cw / worldW;
      const scaleY = ch / worldH;
      const scale = Math.min(scaleX, scaleY, 150);

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      const offsetX = -centerX * scale;
      const offsetY = -centerY * scale;

      renderProjectToCanvas({
        ctx,
        project,
        size: { w: cw, h: ch },
        view: { scale, offsetX, offsetY },
        selectedIds: [],
        showCleanView: false,
        mouseWorld: { x: 0, y: 0 },
        activeTool: undefined,
        cableStartId: null,
        drawState: { phase: 'idle', start: null, cur: null },
        paintStroke: null,
        bgImage,
        printLayerId: layerId,
        isPrinting: true
      });
    }
  }, [project, layerId]);

  return (
    <canvas
      ref={canvasRef}
      width={1200}
      height={800}
      className="print-canvas-img"
      style={{
        width: '100%',
        height: 'auto',
        maxHeight: 'calc(100vh - 120px)',
        objectFit: 'contain',
        backgroundColor: '#F8F7F2',
        border: '1px solid #D4CFC3',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
      }}
    />
  );
}

export function Canvas2D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<View>({ scale: 60, offsetX: 0, offsetY: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [mouseWorld, setMouseWorld] = useState({ x: 0, y: 0 });
  const [drawState, setDrawState] = useState<{ phase: 'idle' | 'drawing-wall'; start: { x: number; y: number } | null; cur: { x: number; y: number } | null }>({ phase: 'idle', start: null, cur: null });
  const [cableStartId, setCableStartId] = useState<string | null>(null);
  const [forceR, setForceR] = useState(0);
  const rafPending = useRef(false);
  const lastClick = useRef<{ time: number; id: string | null }>({ time: 0, id: null });
  const forceRender = () => {
    if (!rafPending.current) {
      rafPending.current = true;
      requestAnimationFrame(() => {
        rafPending.current = false;
        setForceR((f) => f + 1);
      });
    }
  };
  const isPan = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const drawStateRef = useRef(drawState);
  useEffect(() => { drawStateRef.current = drawState; }, [drawState]);
  const viewStart = useRef<View>({ scale: 60, offsetX: 0, offsetY: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const paintStrokeRef = useRef<{ points: Point2D[]; color: string; width: number } | null>(null);

  const { project, activeTool, selectedIds, setSelectedIds, addSelectedId, addWall, addDoor, addWindow, addSocket, addSwitch, addLight, addDistributor, addCable, removeWall, removeSocket, removeSwitch, removeLight, updateBackgroundImage, removeBackgroundImage, activeDoorType, activePaintColor, activePaintWidth, paintSnapToGrid, addSketch, removeSketch, showCleanView } = useStore();
  const GRID_CM = project.settings.gridSize;

  // (room sync removed - was causing infinite loop)
  useEffect(() => {
    if (project.backgroundImage?.dataUrl) {
      const img = new Image();
      img.onload = () => { bgImageRef.current = img; forceRender(); };
      img.src = project.backgroundImage.dataUrl;
    } else { bgImageRef.current = null; }
  }, [project.backgroundImage?.dataUrl]);

  // Resize
  useEffect(() => {
    const resize = () => { const el = containerRef.current; if (!el) return; const rect = el.getBoundingClientRect(); setSize({ w: rect.width, h: rect.height }); };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Room sync effect removed — rooms are now created manually

  // Clear paint stroke when tool changes
  useEffect(() => {
    paintStrokeRef.current = null;
  }, [activeTool]);

  // Listen for wall-drawing cancel trigger from toolbar
  const wallDrawingCancelTrigger = useStore((s) => s.wallDrawingCancelTrigger);
  useEffect(() => {
    if (wallDrawingCancelTrigger > 0 && drawStateRef.current.phase === 'drawing-wall') {
      setDrawState({ phase: 'idle', start: null, cur: null });
    }
  }, [wallDrawingCancelTrigger]);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement) {
        const tag = e.target.tagName.toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) {
          return;
        }
      }
      keysRef.current.add(e.key);
      if (e.key === 'Escape') setDrawState({ phase: 'idle', start: null, cur: null });
      // Pressing Z again while drawing a wall cancels the current wall
      if (e.key === 'z' || e.key === 'Z') {
        if (drawStateRef.current.phase === 'drawing-wall') {
          useStore.getState().triggerWallDrawingCancel();
          return;
        }
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          removeWall(selectedIds.find(id => project.walls.find(w => w.id === id)) || '');
          removeSocket(selectedIds.find(id => project.sockets.find(s => s.id === id)) || '');
          removeSwitch(selectedIds.find(id => project.switches.find(s => s.id === id)) || '');
          removeLight(selectedIds.find(id => project.lights.find(l => l.id === id)) || '');
          setSelectedIds([]);
        }
      }
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [selectedIds, project, removeWall, removeSocket, removeSwitch, removeLight, setSelectedIds]);

  // Native touch handlers on window level
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let mode: 'none' | 'pan' | 'pinch' = 'none';
    let panX = 0, panY = 0, panOX = 0, panOY = 0;
    let pDist = 0, pScale = 60, pOX = 0, pOY = 0;
    const isCanvas = (t: EventTarget | null) => t === canvas || (t instanceof Node && canvas.contains(t));
    const onStart = (e: TouchEvent) => {
      if (!isCanvas(e.target)) return;
      e.preventDefault();
      if (e.touches.length === 1) {
        mode = 'pan';
        panX = e.touches[0].clientX;
        panY = e.touches[0].clientY;
        panOX = viewRef.current.offsetX;
        panOY = viewRef.current.offsetY;
      } else if (e.touches.length === 2) {
        mode = 'pinch';
        const t1 = e.touches[0], t2 = e.touches[1];
        const dx = t2.clientX - t1.clientX, dy = t2.clientY - t1.clientY;
        pDist = Math.hypot(dx, dy) || 1;
        pScale = viewRef.current.scale;
        pOX = viewRef.current.offsetX;
        pOY = viewRef.current.offsetY;
      }
    };
    const onMove = (e: TouchEvent) => {
      if (mode === 'none') return;
      e.preventDefault();
      if (e.touches.length === 1 && mode === 'pan') {
        viewRef.current.offsetX = panOX + (e.touches[0].clientX - panX);
        viewRef.current.offsetY = panOY + (e.touches[0].clientY - panY);
        setForceR((f) => f + 1);
      } else if (e.touches.length === 2 && mode === 'pinch') {
        const t1 = e.touches[0], t2 = e.touches[1];
        const dx = t2.clientX - t1.clientX, dy = t2.clientY - t1.clientY;
        const dist = Math.hypot(dx, dy);
        const ratio = dist / pDist;
        const newScale = Math.max(10, Math.min(300, pScale * ratio));
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        const cw = canvas.width || window.innerWidth;
        const ch = canvas.height || window.innerHeight;
        const worldX = (midX - cw / 2 - pOX) / pScale;
        const worldY = -(midY - ch / 2 - pOY) / pScale;
        viewRef.current.scale = newScale;
        viewRef.current.offsetX = midX - cw / 2 - worldX * newScale;
        viewRef.current.offsetY = midY - ch / 2 + worldY * newScale;
        setForceR((f) => f + 1);
      }
    };
    const onEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) mode = 'none';
      else if (e.touches.length === 1 && mode === 'pinch') {
        mode = 'pan';
        panX = e.touches[0].clientX;
        panY = e.touches[0].clientY;
        panOX = viewRef.current.offsetX;
        panOY = viewRef.current.offsetY;
      }
    };
    window.addEventListener('touchstart', onStart, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  // Mouse world
  const getMouseWorld = useCallback((e: React.MouseEvent) => {
    const c = canvasRef.current; if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    let w = s2w({ x: e.clientX - r.left, y: e.clientY - r.top }, viewRef.current, size.w, size.h);
    if (activeTool === 'paint') {
      return w; // paint uses raw coordinates (snap handled separately)
    }
    if (activeTool === 'wall') {
      w = magnetSnapToWallEndpoints(w, project.walls, 0.3);
      if (drawState.phase === 'drawing-wall' && drawState.start) w = magnetSnapToAxis(w, drawState.start, 0.2);
      return project.settings.snapToGrid ? snapToGrid(w, GRID_CM) : w;
    }
    return project.settings.snapToGrid ? snapToGrid(w, GRID_CM) : w;
  }, [size, project.settings.snapToGrid, GRID_CM, activeTool, project.walls, drawState.phase, drawState.start]);

  // ── DRAW ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.w === 0 || size.h === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderProjectToCanvas({
      ctx,
      project,
      size,
      view: viewRef.current,
      selectedIds,
      showCleanView,
      mouseWorld,
      activeTool,
      activeDoorType,
      cableStartId,
      drawState,
      paintStroke: paintStrokeRef.current,
      bgImage: bgImageRef.current,
    });
  }, [size, project, selectedIds, drawState, mouseWorld, activeTool, activeDoorType, forceR, cableStartId, showCleanView]);

  // ── Global error catcher for canvas clicks ──
  useEffect(() => {
    const handler = (e: ErrorEvent) => {
      console.error('KrobCAD Error:', e.error);
      e.preventDefault();
    };
    window.addEventListener('error', handler);
    return () => window.removeEventListener('error', handler);
  }, []);

  // ── MOUSE HANDLERS ──
  const onDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    try {
      if (e.button === 1 || (e.button === 0 && e.altKey)) { isPan.current = true; panStart.current = { x: e.clientX, y: e.clientY }; viewStart.current = { ...viewRef.current }; return; }
      if (e.button !== 0) return;
      // DEBUG
      // console.log('onDown: tool=' + activeTool);
      const wp = getMouseWorld(e);
      // Layer visibility/lock helpers
      const layerStatus = new Map<string, { visible: boolean; locked: boolean }>();
      for (const l of project.layers) layerStatus.set(l.id, { visible: l.visible, locked: l.locked });
      const isAvailable = (layerId?: string) => {
        const status = layerId ? layerStatus.get(layerId) : layerStatus.get('default');
        return status ? (status.visible && !status.locked) : true;
      };

      switch (activeTool) {
        case 'wall': {
          if (!isAvailable(project.activeLayerId)) return; // Cannot draw on locked/hidden active layer
          if (drawState.phase === 'idle') setDrawState({ phase: 'drawing-wall', start: wp, cur: wp });
          else if (drawState.phase === 'drawing-wall' && drawState.start && distance(drawState.start, wp) > 0.05) {
            addWall({ id: generateId(), start: drawState.start, end: wp, width: 15, height: project.settings.wallHeight, type: 'load-bearing', material: 'brick', category: 'wall' });
            setDrawState({ phase: 'idle', start: null, cur: null });
          }
          break;
        }
        case 'paint': {
          if (!isAvailable(project.activeLayerId)) return;
          const snapWp = paintSnapToGrid ? snapToGrid(wp, GRID_CM) : wp;
          paintStrokeRef.current = { points: [snapWp], color: activePaintColor, width: activePaintWidth };
          break;
        }
        case 'delete': {
          let clickedId: string | null = null;
          let clickedType: 'socket' | 'switch' | 'light' | 'distributor' | 'wall' | 'sketch' | 'door' | 'window' | 'cable' | null = null;

          // Check sketches
          const sketches = project.sketches || [];
          for (let i = sketches.length - 1; i >= 0; i--) {
            const sk = sketches[i];
            if (isAvailable(sk.layerId) && pointToPolylineDistance(wp, sk.points) < 0.15) { clickedId = sk.id; clickedType = 'sketch'; break; }
          }
          if (!clickedId) for (const s of project.sockets) { if (isAvailable(s.layerId) && distance(wp, s.position) < 0.15) { clickedId = s.id; clickedType = 'socket'; break; } }
          if (!clickedId) for (const sw of project.switches) { if (isAvailable(sw.layerId) && distance(wp, sw.position) < 0.15) { clickedId = sw.id; clickedType = 'switch'; break; } }
          if (!clickedId) for (const l of project.lights) { if (isAvailable(l.layerId) && distance(wp, l.position) < 0.15) { clickedId = l.id; clickedType = 'light'; break; } }
          if (!clickedId) for (const d of project.distributors) { if (isAvailable(d.layerId) && distance(wp, d.position) < 0.2) { clickedId = d.id; clickedType = 'distributor'; break; } }
          if (!clickedId) for (const d of project.doors) {
            if (!isAvailable(d.layerId)) continue;
            const w = project.walls.find(wall => wall.id === d.wallId);
            if (!w) continue;
            const wallLen = getWallLength(w);
            if (wallLen === 0) continue;
            const doorCenterDist = d.position + (d.width / 100) / 2;
            if (doorCenterDist > wallLen) continue;
            const t = doorCenterDist / wallLen;
            const cx = w.start.x + (w.end.x - w.start.x) * t;
            const cy = w.start.y + (w.end.y - w.start.y) * t;
            const halfLen = (d.width / 100) / 2;
            if (distance(wp, { x: cx, y: cy }) < halfLen + 0.15) { clickedId = d.id; clickedType = 'door'; break; }
          }
          if (!clickedId) for (const win of project.windows) {
            if (!isAvailable(win.layerId)) continue;
            const w = project.walls.find(wall => wall.id === win.wallId);
            if (!w) continue;
            const wallLen = getWallLength(w);
            if (wallLen === 0) continue;
            const winCenterDist = win.position + (win.width / 100) / 2;
            if (winCenterDist > wallLen) continue;
            const t = winCenterDist / wallLen;
            const cx = w.start.x + (w.end.x - w.start.x) * t;
            const cy = w.start.y + (w.end.y - w.start.y) * t;
            const halfLen = (win.width / 100) / 2;
            if (distance(wp, { x: cx, y: cy }) < halfLen + 0.15) { clickedId = win.id; clickedType = 'window'; break; }
          }
          if (!clickedId) for (const c of project.cables) {
            if (isAvailable(c.layerId) && pointToPolylineDistance(wp, c.path) < 0.15) { clickedId = c.id; clickedType = 'cable'; break; }
          }
          if (!clickedId) for (const w of project.walls) { if (isAvailable(w.layerId) && isPointNearWall(wp, w, 0.15)) { clickedId = w.id; clickedType = 'wall'; break; } }

          if (clickedId && clickedType) {
            const s = useStore.getState();
            if (clickedType === 'wall') s.removeWall(clickedId);
            else if (clickedType === 'door') s.removeDoor(clickedId);
            else if (clickedType === 'window') s.removeWindow(clickedId);
            else if (clickedType === 'socket') s.removeSocket(clickedId);
            else if (clickedType === 'switch') s.removeSwitch(clickedId);
            else if (clickedType === 'light') s.removeLight(clickedId);
            else if (clickedType === 'distributor') s.removeDistributor(clickedId);
            else if (clickedType === 'cable') s.removeCable(clickedId);
            else if (clickedType === 'sketch') s.removeSketch(clickedId);

            // Clear selection if the deleted item was selected
            if (selectedIds.includes(clickedId)) {
              setSelectedIds(selectedIds.filter(id => id !== clickedId));
            }
          } else {
            // Pan on empty area
            isPan.current = true;
            panStart.current = { x: e.clientX, y: e.clientY };
            viewStart.current = { ...viewRef.current };
          }
          break;
        }
        case 'select': {
          let found = false;
          let clickedId: string | null = null;
          let clickedType: 'socket' | 'switch' | 'light' | 'distributor' | 'wall' | 'sketch' | 'door' | 'window' | null = null;
          // Find what's under cursor (sketches first in reverse = topmost)
          const sketches = project.sketches || [];
          for (let i = sketches.length - 1; i >= 0; i--) {
            const sk = sketches[i];
            if (isAvailable(sk.layerId) && pointToPolylineDistance(wp, sk.points) < 0.15) { clickedId = sk.id; clickedType = 'sketch'; break; }
          }
          if (!clickedId) for (const s of project.sockets) { if (isAvailable(s.layerId) && distance(wp, s.position) < 0.15) { clickedId = s.id; clickedType = 'socket'; break; } }
          if (!clickedId) for (const sw of project.switches) { if (isAvailable(sw.layerId) && distance(wp, sw.position) < 0.15) { clickedId = sw.id; clickedType = 'switch'; break; } }
          if (!clickedId) for (const l of project.lights) { if (isAvailable(l.layerId) && distance(wp, l.position) < 0.15) { clickedId = l.id; clickedType = 'light'; break; } }
          if (!clickedId) for (const d of project.distributors) { if (isAvailable(d.layerId) && distance(wp, d.position) < 0.2) { clickedId = d.id; clickedType = 'distributor'; break; } }
          // Check doors: door is on a wall segment, center at position + width/200
          if (!clickedId) for (const d of project.doors) {
            if (!isAvailable(d.layerId)) continue;
            const w = project.walls.find(wall => wall.id === d.wallId);
            if (!w) continue;
            const wallLen = getWallLength(w);
            if (wallLen === 0) continue;
            const doorCenterDist = d.position + (d.width / 100) / 2;
            if (doorCenterDist > wallLen) continue; // door extends past wall end
            const t = doorCenterDist / wallLen;
            const cx = w.start.x + (w.end.x - w.start.x) * t;
            const cy = w.start.y + (w.end.y - w.start.y) * t;
            const halfLen = (d.width / 100) / 2;
            if (distance(wp, { x: cx, y: cy }) < halfLen + 0.15) {
              clickedId = d.id; clickedType = 'door'; break;
            }
          }
          // Check windows: window is on a wall segment, center at position + width/200
          if (!clickedId && project.windows) for (const win of project.windows) {
            if (!isAvailable(win.layerId)) continue;
            const w = project.walls.find(wall => wall.id === win.wallId);
            if (!w) continue;
            const wallLen = getWallLength(w);
            if (wallLen === 0) continue;
            const winCenterDist = win.position + (win.width / 100) / 2;
            if (winCenterDist > wallLen) continue;
            const t = winCenterDist / wallLen;
            const cx = w.start.x + (w.end.x - w.start.x) * t;
            const cy = w.start.y + (w.end.y - w.start.y) * t;
            const halfLen = (win.width / 100) / 2;
            if (distance(wp, { x: cx, y: cy }) < halfLen + 0.15) {
              clickedId = win.id; clickedType = 'window'; break;
            }
          }
          if (!clickedId) for (const w of project.walls) { if (isAvailable(w.layerId) && isPointNearWall(wp, w, 0.15)) { clickedId = w.id; clickedType = 'wall'; break; } }

          // Double-click detection (< 400ms on same device) — toggle side for sockets/switches
          const now = Date.now();
          if (clickedId && clickedId === lastClick.current.id && now - lastClick.current.time < 400) {
            // Double-click: toggle side
            if (clickedType === 'socket') {
              const s = project.sockets.find(x => x.id === clickedId);
              if (s) useStore.getState().updateSocket(s.id, { side: s.side === 'inside' ? 'outside' : 'inside' });
            } else if (clickedType === 'switch') {
              const sw = project.switches.find(x => x.id === clickedId);
              if (sw) useStore.getState().updateSwitch(sw.id, { side: sw.side === 'inside' ? 'outside' : 'inside' });
            }
            lastClick.current = { time: 0, id: null }; // reset
            found = true;
          } else if (clickedId) {
            // Single click: select
            lastClick.current = { time: now, id: clickedId };
            if (e.shiftKey) addSelectedId(clickedId); else setSelectedIds([clickedId]);
            found = true;
          }

          if (!found && !e.shiftKey) {
            setSelectedIds([]);
            // Pan on empty area: click+drag to move the plan (MacBook / one-finger)
            isPan.current = true;
            panStart.current = { x: e.clientX, y: e.clientY };
            viewStart.current = { ...viewRef.current };
          }
          break;
        }
        case 'door': {
          const w = findWallAtPoint(wp, project.walls, 0.3);
          if (w && isAvailable(w.layerId) && isAvailable(project.activeLayerId)) {
            const doorWidth = activeDoorType === 'double' ? 150 : activeDoorType === 'garage' ? 200 : 90;
            const wallLen = getWallLength(w);
            const halfW = (doorWidth / 200);
            let pos = distance(projectPointOnWall(wp, w), w.start) - halfW;
            pos = Math.max(0, Math.min(pos, wallLen - (doorWidth / 100)));
            addDoor({ id: generateId(), wallId: w.id, position: pos, width: doorWidth, height: activeDoorType === 'garage' ? 220 : 200, type: activeDoorType, doorSwing: 'inward', category: 'door' });
          }
          break;
        }
        case 'window': {
          const w = findWallAtPoint(wp, project.walls, 0.3);
          if (w && isAvailable(w.layerId) && isAvailable(project.activeLayerId)) {
            const winWidth = 100;
            const wallLen = getWallLength(w);
            let pos = distance(projectPointOnWall(wp, w), w.start) - 0.5;
            pos = Math.max(0, Math.min(pos, wallLen - 1));
            addWindow({ id: generateId(), wallId: w.id, position: pos, width: winWidth, height: 120, sillHeight: 90, type: 'standard', category: 'window' });
          }
          break;
        }
        case 'socket': { const w = findWallAtPoint(wp, project.walls, 0.3); if (w && isAvailable(w.layerId) && isAvailable(project.activeLayerId)) { const pw = getSnappedDevicePosition(wp, w, project); addSocket({ id: generateId(), wallId: w.id, position: pw, height: 30, side: determineSide(w, project.walls, project.rooms), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: `Z${project.sockets.length + 1}`, category: 'electrical', elementType: 'socket' }); } break; }
        case 'switch': { const w = findWallAtPoint(wp, project.walls, 0.3); if (w && isAvailable(w.layerId) && isAvailable(project.activeLayerId)) { const pw = getSnappedDevicePosition(wp, w, project); addSwitch({ id: generateId(), wallId: w.id, position: pw, height: 110, side: determineSide(w, project.walls, project.rooms), switchType: 'type1', phase: 'L1', label: `S${project.switches.length + 1}`, category: 'electrical', elementType: 'switch' }); } break; }
        case 'light': { if (isAvailable(project.activeLayerId)) addLight({ id: generateId(), position: wp, height: project.settings.wallHeight, lightType: 'led', power: 40, phase: 'L1', label: `Sv${project.lights.length + 1}`, category: 'electrical', elementType: 'light' }); break; }
        case 'distributor': { if (isAvailable(project.activeLayerId)) addDistributor({ id: generateId(), position: wp, wallId: '', height: 150, modulesPerRow: 12, rows: 2, type: 'wall-mounted', label: 'Hlavní rozvaděč', category: 'distributor', elements: [], wires: [], circuits: [] }); break; }

        case 'cable': {
          // Find device under cursor
          let deviceId: string | null = null;
          for (const s of project.sockets) { if (distance(wp, s.position) < 0.2) { deviceId = s.id; break; } }
          if (!deviceId) for (const sw of project.switches) { if (distance(wp, sw.position) < 0.2) { deviceId = sw.id; break; } }
          if (!deviceId) for (const l of project.lights) { if (distance(wp, l.position) < 0.2) { deviceId = l.id; break; } }
          if (!deviceId) for (const d of project.distributors) { if (distance(wp, d.position) < 0.2) { deviceId = d.id; break; } }

          if (deviceId) {
            if (!cableStartId) {
              setCableStartId(deviceId);
            } else if (cableStartId !== deviceId) {
              try {
                // Determine cable type based on BOTH devices
                const startSocket = project.sockets.find(s => s.id === cableStartId);
                const endSocket = project.sockets.find(s => s.id === deviceId);
                let cableType: any = 'CYKY-J 3x1.5'; // default for lights/switches
                if (startSocket?.socketType === 'internet' || endSocket?.socketType === 'internet') {
                  cableType = 'UTP Cat 6';
                } else if (startSocket?.socketType === 'tv' || endSocket?.socketType === 'tv') {
                  cableType = 'Koax 75Ω';
                } else if (startSocket?.phase === 'L3' || endSocket?.phase === 'L3') {
                  cableType = 'CYKY-J 5x2.5';
                } else if (startSocket || endSocket) {
                  cableType = 'CYKY-J 3x2.5';
                }
                // Generate wall-following path
                const path = generateCablePath(cableStartId, deviceId, project.walls, project.sockets, project.switches, project.lights, project.distributors);
                addCable({ id: generateId(), startDeviceId: cableStartId, endDeviceId: deviceId, cableType, path: path && path.length >= 2 ? path : [startSocket?.position || { x: 0, y: 0 }, endSocket?.position || { x: 0, y: 0 }], phase: 'L1', category: 'cable' });
              } catch (err) {
                console.error('Cable error:', err);
              }
              setCableStartId(null);
            }
          }
          break;
        }
      }
    } catch (err) { console.error('onDown error:', err); }
  }, [activeTool, drawState, getMouseWorld, project, addWall, addDoor, addWindow, addSocket, addSwitch, addLight, addDistributor, addCable, removeWall, removeSocket, removeSwitch, removeLight, setSelectedIds, addSelectedId, cableStartId, setCableStartId, activeDoorType, addSketch, removeSketch, paintSnapToGrid, activePaintColor, activePaintWidth, GRID_CM]);

  const onMove = useCallback((e: React.MouseEvent) => {
    const wp = getMouseWorld(e); setMouseWorld(wp);
    if (isPan.current) { viewRef.current = { ...viewStart.current, offsetX: viewStart.current.offsetX + (e.clientX - panStart.current.x), offsetY: viewStart.current.offsetY + (e.clientY - panStart.current.y) }; forceRender(); return; }
    if (drawState.phase === 'drawing-wall') setDrawState(prev => ({ ...prev, cur: wp }));
    if (activeTool === 'paint' && paintStrokeRef.current) {
      const snapWp = paintSnapToGrid ? snapToGrid(wp, GRID_CM) : wp;
      paintStrokeRef.current.points.push(snapWp);
      forceRender();
    }
  }, [getMouseWorld, drawState.phase, activeTool, paintSnapToGrid, GRID_CM]);

  const onUp = useCallback(() => {
    isPan.current = false;
    if (activeTool === 'paint' && paintStrokeRef.current && paintStrokeRef.current.points.length > 1) {
      addSketch({
        id: generateId(),
        points: [...paintStrokeRef.current.points],
        color: paintStrokeRef.current.color,
        width: paintStrokeRef.current.width,
        category: 'sketch',
      });
      paintStrokeRef.current = null;
      forceRender();
    }
  }, [activeTool, addSketch]);
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wp = s2w({ x: sx, y: sy }, viewRef.current, size.w, size.h);
    const f = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(10, Math.min(300, viewRef.current.scale * f));
    viewRef.current.scale = newScale;
    viewRef.current.offsetX = sx - size.w / 2 - wp.x * newScale;
    viewRef.current.offsetY = sy - size.h / 2 + wp.y * newScale;
    forceRender();
  }, [size]);

  // ── TOUCH HANDLERS (mobile) ──
  // 1 finger = pan (move plan), 2 fingers = pinch zoom around finger midpoint
  // Sync hint to global store for Toolbar to display
  useEffect(() => {
    let h = '';
    if (activeTool === 'wall' && drawState.phase === 'idle') h = 'Klikněte pro začátek zdi';
    else if (activeTool === 'wall' && drawState.phase === 'drawing-wall') h = 'Klikněte pro konec zdi (Esc = zrušit)';
    else if (activeTool === 'socket') h = 'Najeďte na zeď a klikněte';
    else if (activeTool === 'switch') h = 'Najeďte na zeď a klikněte';
    else if (activeTool === 'door') h = 'Klikněte na zeď';
    else if (activeTool === 'window') h = 'Klikněte na zeď';
    else if (activeTool === 'light') h = 'Klikněte do prostoru';
    else if (activeTool === 'distributor') h = 'Klikněte do prostoru pro rozvaděč';
    else if (activeTool === 'cable') h = cableStartId ? 'Klikněte na cílové zařízení' : 'Klikněte na startovací zařízení';
    else if (activeTool === 'delete') h = 'Klikněte na prvek';

    useStore.getState().setHint(h);
  }, [activeTool, drawState.phase, cableStartId]);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden" style={{ cursor: activeTool === 'select' ? 'default' : activeTool === 'delete' ? 'not-allowed' : 'crosshair' }}>
      <canvas ref={canvasRef} width={size.w} height={size.h} className="block" style={{ touchAction: 'none' }} onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp} onWheel={onWheel} />
      {/* Background image controls */}
      {project.backgroundImage && (
        <div className="absolute top-3 right-3 bg-[#2D2D2D]/95 text-[#E8E8E0] rounded-lg shadow-lg p-3 w-56 z-20 border border-[#4D4D4D]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold">Podklad</span>
            <button onClick={() => removeBackgroundImage()} className="text-[#8A8580] hover:text-red-400">&times;</button>
          </div>
          <div className="mb-2"><label className="text-[10px] text-[#8A8580] block mb-1">Průhlednost</label><input type="range" min="0.1" max="1" step="0.05" value={project.backgroundImage.opacity} onChange={(e) => updateBackgroundImage({ opacity: Number(e.target.value) })} className="w-full h-1 bg-[#4D4D4D] rounded-lg appearance-none cursor-pointer accent-[#E8923C]" /></div>
          <div className="mb-2"><label className="text-[10px] text-[#8A8580] block mb-1">Měřítko</label><div className="flex items-center gap-1"><button onClick={() => updateBackgroundImage({ scale: Math.max(0.1, project.backgroundImage!.scale * 0.9) })} className="px-2 py-0.5 bg-[#3D3D3D] rounded text-xs hover:bg-[#4D4D4D]">-</button><span className="text-xs font-mono w-12 text-center">{(project.backgroundImage.scale * 100).toFixed(0)}%</span><button onClick={() => updateBackgroundImage({ scale: Math.min(5, project.backgroundImage!.scale * 1.1) })} className="px-2 py-0.5 bg-[#3D3D3D] rounded text-xs hover:bg-[#4D4D4D]">+</button></div></div>
          <div className="mb-2"><label className="text-[10px] text-[#8A8580] block mb-1">Posun</label><div className="flex items-center gap-1"><button onClick={() => updateBackgroundImage({ offsetX: project.backgroundImage!.offsetX - 20 })} className="px-1.5 py-0.5 bg-[#3D3D3D] rounded text-[10px] hover:bg-[#4D4D4D]">&larr;</button><button onClick={() => updateBackgroundImage({ offsetX: project.backgroundImage!.offsetX + 20 })} className="px-1.5 py-0.5 bg-[#3D3D3D] rounded text-[10px] hover:bg-[#4D4D4D]">&rarr;</button><button onClick={() => updateBackgroundImage({ offsetY: project.backgroundImage!.offsetY - 20 })} className="px-1.5 py-0.5 bg-[#3D3D3D] rounded text-[10px] hover:bg-[#4D4D4D]">&uarr;</button><button onClick={() => updateBackgroundImage({ offsetY: project.backgroundImage!.offsetY + 20 })} className="px-1.5 py-0.5 bg-[#3D3D3D] rounded text-[10px] hover:bg-[#4D4D4D]">&darr;</button></div></div>
        </div>
      )}
    </div>
  );
}