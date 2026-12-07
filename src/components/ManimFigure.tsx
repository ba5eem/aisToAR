import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './ManimFigure.module.css';

export type ProofSceneType = 'mercator-to-ar' | 'ais-bit-unpack' | 'mid-shard-lookup';

interface ManimFigureProps {
  id: string;
  videoSrc?: string;
  posterSrc?: string;
  scene?: ProofSceneType;
  title: string;
  caption: string;
}

interface StageMarker {
  label: string;
  startNorm: number;
}

const SCENE_CONFIG: Record<ProofSceneType, { durationSec: number; stages: StageMarker[] }> = {
  'mercator-to-ar': {
    durationSec: 9.2,
    stages: [
      { label: '1. WGS84 Sphere', startNorm: 0.0 },
      { label: '2. _latLongToMerc()', startNorm: 0.25 },
      { label: '3. Origin Δ(x, y)', startNorm: 0.52 },
      { label: '4. AR (x, -z)', startNorm: 0.77 },
    ],
  },
  'ais-bit-unpack': {
    durationSec: 8.4,
    stages: [
      { label: '1. Raw !AIVDM', startNorm: 0.0 },
      { label: '2. 6-Bit → 168b', startNorm: 0.28 },
      { label: '3. Bit-Slice Fields', startNorm: 0.58 },
    ],
  },
  'mid-shard-lookup': {
    durationSec: 8.4,
    stages: [
      { label: '1. O(N) 64,119 Scan', startNorm: 0.0 },
      { label: '2. 14 ITU Shards', startNorm: 0.33 },
      { label: '3. O(1) Hash Map', startNorm: 0.68 },
    ],
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string,
  lineWidth = 1
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const head = 8;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - 0.42), y2 - head * Math.sin(angle - 0.42));
  ctx.lineTo(x2 - head * Math.cos(angle + 0.42), y2 - head * Math.sin(angle + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderMercatorScene(ctx: CanvasRenderingContext2D, W: number, H: number, p: number) {
  const s2 = smoothstep(0.22, 0.36, p); // Unwrap to Mercator
  const s3 = smoothstep(0.5, 0.64, p); // Subtract observer origin
  const s4 = smoothstep(0.75, 0.88, p); // Negate Y -> -Z AR space

  // Subtle background blueprint grid
  ctx.strokeStyle = 'rgba(75, 156, 211, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < W; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 40; gy < H; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Left Panel: WGS84 Curved Globe morphing / feeding into Mercator
  const globeCx = W * 0.22;
  const globeCy = H * 0.48;
  const globeR = Math.min(W, H) * 0.25;

  ctx.save();
  ctx.globalAlpha = 1 - s3 * 0.55;

  // Sphere outline
  ctx.beginPath();
  ctx.arc(globeCx, globeCy, globeR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(13, 30, 48, 0.75)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#4B9CD3';
  ctx.stroke();

  // Latitude parallels
  [-0.55, -0.28, 0, 0.28, 0.55].forEach((latFrac, idx) => {
    const py = globeCy + latFrac * globeR;
    const rx = Math.sqrt(Math.max(0, 1 - latFrac * latFrac)) * globeR;
    ctx.beginPath();
    ctx.ellipse(globeCx, py, rx, rx * 0.22, 0, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 1 ? 'rgba(201, 154, 73, 0.7)' : 'rgba(151, 169, 186, 0.22)';
    ctx.lineWidth = idx === 1 ? 1.5 : 1;
    ctx.stroke();
  });

  // Rotating meridians
  const rot = p * Math.PI * 1.4;
  for (let m = 0; m < 5; m++) {
    const ang = rot + (m / 5) * Math.PI;
    const rx = Math.abs(Math.cos(ang)) * globeR;
    ctx.beginPath();
    ctx.ellipse(globeCx, globeCy, Math.max(2, rx), globeR, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(151, 169, 186, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Oahu point on sphere (21.3°N)
  const oahuX = globeCx - globeR * 0.24;
  const oahuY = globeCy - globeR * 0.34;
  ctx.beginPath();
  ctx.arc(oahuX, oahuY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#2EC47A';
  ctx.fill();

  const shipGlobeX = oahuX + 16;
  const shipGlobeY = oahuY - 13;
  ctx.beginPath();
  ctx.arc(shipGlobeX, shipGlobeY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#E05A3A';
  ctx.fill();

  ctx.fillStyle = '#EDEAE2';
  ctx.font = '600 12px monospace';
  ctx.fillText('WGS84 SPHERE (R = 6,378,137m)', globeCx - globeR, globeCy - globeR - 14);
  ctx.fillStyle = '#97A9BA';
  ctx.font = '11px monospace';
  ctx.fillText('Oahu: 21.3081°N, -157.8090°W', globeCx - globeR, globeCy + globeR + 20);
  ctx.restore();

  // Projection ray from globe to flat plane
  if (s2 > 0.02) {
    drawArrow(
      ctx,
      globeCx + globeR + 12,
      globeCy,
      W * 0.44 - 12,
      globeCy,
      'rgba(201, 154, 73, 0.85)',
      1.8
    );
  }

  // Right Stage: Cylindrical Mercator Plane -> Origin Subtracted -> AR (-Z)
  const planeLeft = W * 0.45;
  const planeTop = H * 0.14;
  const planeW = W * 0.49;
  const planeH = H * 0.68;

  drawRoundedBox(
    ctx,
    planeLeft,
    planeTop,
    planeW,
    planeH,
    6,
    'rgba(6, 13, 21, 0.9)',
    'rgba(237, 234, 226, 0.2)',
    1.2
  );

  // Inner plane grid
  ctx.strokeStyle = 'rgba(237, 234, 226, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const gx = planeLeft + (planeW * i) / 6;
    ctx.beginPath();
    ctx.moveTo(gx, planeTop);
    ctx.lineTo(gx, planeTop + planeH);
    ctx.stroke();
  }
  for (let j = 1; j < 5; j++) {
    const gy = planeTop + (planeH * j) / 5;
    ctx.beginPath();
    ctx.moveTo(planeLeft, gy);
    ctx.lineTo(planeLeft + planeW, gy);
    ctx.stroke();
  }

  // Observer & Target positions morphing across stages 2 -> 3 -> 4
  const startObsX = planeLeft + planeW * 0.34;
  const startObsY = planeTop + planeH * 0.66;
  const originObsX = planeLeft + planeW * 0.32;
  const originObsY = planeTop + planeH * 0.56;

  const obsX = startObsX + (originObsX - startObsX) * s3;
  const obsY = startObsY + (originObsY - startObsY) * s3;

  const dxPx = planeW * 0.36;
  const dyPx = planeH * 0.3; // upward on screen = North

  const targetX = obsX + dxPx * s2;
  const targetY = obsY - dyPx * s2;

  // Axes around observer once s3 begins
  if (s3 > 0.05) {
    ctx.save();
    ctx.globalAlpha = s3;
    // +X East Axis
    drawArrow(ctx, obsX - 28, obsY, planeLeft + planeW - 22, obsY, 'rgba(151, 169, 186, 0.6)', 1.4);
    ctx.fillStyle = '#97A9BA';
    ctx.font = '11px monospace';
    ctx.fillText('+X (East m)', planeLeft + planeW - 92, obsY + 16);

    // North Axis: transitions label from +Δy (Mercator North) to -Z (ViroReact AR Camera Forward)
    const axisColor = s4 > 0.3 ? '#E05A3A' : 'rgba(75, 156, 211, 0.75)';
    drawArrow(ctx, obsX, obsY + 26, obsX, planeTop + 22, axisColor, 1.6);
    ctx.fillStyle = s4 > 0.3 ? '#E05A3A' : '#4B9CD3';
    ctx.font = '600 11px monospace';
    ctx.fillText(
      s4 > 0.4 ? '-Z (ARKit Forward / North)' : '+Y (Mercator North)',
      obsX + 8,
      planeTop + 28
    );
    ctx.restore();
  }

  // Component dashed legs + hypotenuse vector
  if (s2 > 0.1) {
    ctx.save();
    ctx.globalAlpha = s2;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#C99A49';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(obsX, obsY);
    ctx.lineTo(targetX, obsY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sightline vector
    drawArrow(ctx, obsX, obsY, targetX, targetY, s4 > 0.3 ? '#E05A3A' : '#2EC47A', 2.2);

    // Δx & Δy/-z labels
    if (s3 > 0.2) {
      ctx.fillStyle = '#C99A49';
      ctx.font = '600 11px monospace';
      ctx.fillText('Δx = +570.85 m', obsX + dxPx * 0.24, obsY - 7);
      ctx.fillStyle = s4 > 0.4 ? '#E05A3A' : '#4B9CD3';
      ctx.fillText(
        s4 > 0.4 ? 'z = -Δy = -455.01 m' : 'Δy = +455.01 m',
        targetX - 128,
        obsY - dyPx * 0.46
      );
    }
    ctx.restore();
  }

  // Observer dot
  ctx.beginPath();
  ctx.arc(obsX, obsY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#2EC47A';
  ctx.fill();
  ctx.fillStyle = '#EDEAE2';
  ctx.font = '11px monospace';
  ctx.fillText(s3 > 0.5 ? 'Observer (0, 0)' : 'devMerc (R.startA)', obsX - 18, obsY + 20);

  // Vessel dot + AR HUD card lock in Stage 4
  if (s2 > 0.05) {
    ctx.beginPath();
    ctx.arc(targetX, targetY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#E05A3A';
    ctx.fill();

    if (s4 > 0.2) {
      ctx.save();
      ctx.globalAlpha = s4;
      const cardW = 166;
      const cardH = 44;
      const cx = Math.min(planeLeft + planeW - cardW - 10, targetX - cardW * 0.5);
      const cy = Math.max(planeTop + 10, targetY - 56);
      drawRoundedBox(ctx, cx, cy, cardW, cardH, 4, '#08121d', '#E05A3A', 1.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('◉ R.endC AR TARGET', cx + 9, cy + 17);
      ctx.fillStyle = '#C99A49';
      ctx.font = '10.5px monospace';
      ctx.fillText('x:+570.8m  z:-455.0m', cx + 9, cy + 34);
      ctx.restore();
    } else {
      ctx.fillStyle = '#EDEAE2';
      ctx.font = '11px monospace';
      ctx.fillText('objMerc (R.endC)', targetX - 45, targetY - 12);
    }
  }

  // Bottom Equation Banner showing active mathematical step
  const eqY = H * 0.86;
  drawRoundedBox(
    ctx,
    W * 0.05,
    eqY,
    W * 0.9,
    H * 0.1,
    4,
    '#050b12',
    'rgba(201, 154, 73, 0.4)',
    1
  );
  ctx.fillStyle = '#C99A49';
  ctx.font = '600 12px monospace';
  let eqText =
    'STEP 1 · Geodetic WGS84: startA(21.3081°, -157.8090°) → endC(21.3119°, -157.8038°)';
  if (p >= 0.25 && p < 0.52) {
    eqText = 'STEP 2 · _latLongToMerc(): x = R·λ , y = R·ln(tan(π/4 + φ/2))  [EPSG:3857 m]';
  } else if (p >= 0.52 && p < 0.77) {
    eqText = 'STEP 3 · Local Offset: Δx = objMerc.x - devMerc.x (+570.85m), Δy = +455.01m';
  } else if (p >= 0.77) {
    eqText =
      'STEP 4 · transformPointToAR(): { x: +570.85m, z: -Δy (-455.01m) }  [ARKit -Z]';
  }
  ctx.fillText(eqText, W * 0.07, eqY + H * 0.062, W * 0.86);
}

function renderBitUnpackScene(ctx: CanvasRenderingContext2D, W: number, H: number, p: number) {
  const s2 = smoothstep(0.24, 0.42, p);
  const s3 = smoothstep(0.54, 0.72, p);

  // Stage 1: Raw NMEA !AIVDM frame box
  drawRoundedBox(
    ctx,
    W * 0.05,
    H * 0.08,
    W * 0.9,
    H * 0.16,
    5,
    '#060e17',
    'rgba(75, 156, 211, 0.45)',
    1.2
  );
  ctx.fillStyle = '#97A9BA';
  ctx.font = '11px monospace';
  ctx.fillText(
    '1. RAW ITU-R M.1371 VHF SERIAL SENTENCE (28 PAYLOAD CHARS × 6 BITS = 168 BITS)',
    W * 0.07,
    H * 0.135,
    W * 0.86
  );

  ctx.font = '600 13.5px monospace';
  ctx.fillStyle = '#6A7B8C';
  ctx.fillText('!AIVDM,1,1,,A,', W * 0.07, H * 0.2);
  ctx.fillStyle = '#C99A49';
  ctx.fillText('15N4cJ001G?t7P<H4R0mB0<00000', W * 0.23, H * 0.2);
  ctx.fillStyle = '#2EC47A';
  ctx.fillText(',0*35 ✓ XOR OK', W * 0.56, H * 0.2);

  // Stage 2: 6-Bit ASCII de-armoring cells
  if (s2 > 0.02) {
    ctx.save();
    ctx.globalAlpha = s2;
    ctx.fillStyle = '#97A9BA';
    ctx.font = '11px monospace';
    ctx.fillText(
      '2. 6-BIT ASCII UNPACKING: val = charCode - 48 (if val > 40, val -= 8)',
      W * 0.05,
      H * 0.32,
      W * 0.9
    );

    const sampleChars = [
      { ch: '1', code: 49, bits: '000001' },
      { ch: '5', code: 53, bits: '000101' },
      { ch: 'N', code: 78, bits: '011110' },
      { ch: '4', code: 52, bits: '000100' },
      { ch: 'c', code: 99, bits: '101011' },
      { ch: 'J', code: 74, bits: '011010' },
      { ch: '0', code: 48, bits: '000000' },
    ];
    const cellW = (W * 0.9) / sampleChars.length;
    sampleChars.forEach((item, i) => {
      const cx = W * 0.05 + i * cellW;
      const cy = H * 0.355;
      drawRoundedBox(ctx, cx, cy, cellW - 6, H * 0.17, 4, '#091624', 'rgba(201,154,73,0.4)', 1);
      ctx.fillStyle = '#EDEAE2';
      ctx.font = '700 13px monospace';
      ctx.fillText(`'${item.ch}' (${item.code})`, cx + 8, cy + 24);
      ctx.fillStyle = '#4B9CD3';
      ctx.font = '600 12px monospace';
      ctx.fillText(item.bits, cx + 8, cy + 48);
    });
    ctx.restore();
  }

  // Stage 3: Contiguous 168-Bit Vector Sliced into Structured Maritime Fields
  if (s3 > 0.02) {
    ctx.save();
    ctx.globalAlpha = s3;
    ctx.fillStyle = '#97A9BA';
    ctx.font = '11px monospace';
    ctx.fillText(
      '3. CONTIGUOUS 168-BIT STREAM SLICED INTO STRUCTURED TELEMETRY:',
      W * 0.05,
      H * 0.61,
      W * 0.9
    );

    const slices = [
      { name: 'MSG TYPE', bits: 'b[0..5]', val: 'Type 1', color: '#4B9CD3', wFrac: 0.13 },
      { name: 'MMSI (30b)', bits: 'b[8..37]', val: '367400210', color: '#E05A3A', wFrac: 0.21 },
      { name: 'SOG (10b)', bits: 'b[50..59]', val: '8.4 kt', color: '#C99A49', wFrac: 0.14 },
      { name: 'LON (28b ±)', bits: 'b[61..88]', val: '-157.8745°', color: '#2EC47A', wFrac: 0.2 },
      { name: 'LAT (27b ±)', bits: 'b[89..115]', val: '21.3012°', color: '#2EC47A', wFrac: 0.18 },
      { name: 'HDG (9b)', bits: 'b[128..136]', val: '280°', color: '#4B9CD3', wFrac: 0.14 },
    ];

    let curX = W * 0.05;
    const totalW = W * 0.9;
    const boxY = H * 0.645;
    slices.forEach((sl) => {
      const bw = totalW * sl.wFrac - 5;
      drawRoundedBox(ctx, curX, boxY, bw, H * 0.25, 4, '#07111c', sl.color, 1.5);
      ctx.fillStyle = sl.color;
      ctx.font = '700 10.5px monospace';
      ctx.fillText(sl.name, curX + 7, boxY + 22, bw - 12);
      ctx.fillStyle = '#97A9BA';
      ctx.font = '10px monospace';
      ctx.fillText(sl.bits, curX + 7, boxY + 42, bw - 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12px monospace';
      ctx.fillText(sl.val, curX + 7, boxY + 70, bw - 12);
      curX += bw + 5;
    });
    ctx.restore();
  }
}

function renderShardLookupScene(ctx: CanvasRenderingContext2D, W: number, H: number, p: number) {
  const s2 = smoothstep(0.3, 0.46, p);
  const s3 = smoothstep(0.65, 0.8, p);

  // Row 1: June 29, 2018 Monolithic Scan (64,119 comparisons)
  const r1Y = H * 0.1;
  drawRoundedBox(ctx, W * 0.05, r1Y, W * 0.9, H * 0.22, 5, '#07111b', 'rgba(224,90,58,0.5)', 1.2);
  ctx.fillStyle = '#E05A3A';
  ctx.font = '700 12px monospace';
  ctx.fillText(
    'JUNE 29, 2018 (f3174db) · MONOLITHIC Array.filter() OVER 64,119 SHIPS',
    W * 0.07,
    r1Y + 24,
    W * 0.86
  );

  const barX = W * 0.07;
  const barMaxW = W * 0.56;
  drawRoundedBox(ctx, barX, r1Y + 40, barMaxW, 22, 3, '#1a1114', '#E05A3A', 1);
  const scanW = barMaxW * clamp01(p * 2.8);
  ctx.fillStyle = 'rgba(224, 90, 58, 0.72)';
  ctx.fillRect(barX + 1, r1Y + 41, Math.max(0, scanW - 2), 20);
  ctx.fillStyle = '#EDEAE2';
  ctx.font = '600 11.5px monospace';
  ctx.fillText('64,119 scans / packet', barX + barMaxW + 14, r1Y + 55, W * 0.28);

  // Row 2: July 2, 2018 14-Shard ITU MID Router
  if (s2 > 0.02) {
    ctx.save();
    ctx.globalAlpha = s2;
    const r2Y = H * 0.38;
    drawRoundedBox(ctx, W * 0.05, r2Y, W * 0.9, H * 0.28, 5, '#07111b', 'rgba(201,154,73,0.55)', 1.2);
    ctx.fillStyle = '#C99A49';
    ctx.font = '700 12px monospace';
    ctx.fillText(
      'JULY 2, 2018 (5d065a6) · mmsi.slice(0,3) → 14 ITU COUNTRY SHARDS (data/index.js)',
      W * 0.07,
      r2Y + 24,
      W * 0.86
    );

    const shards = [
      { mid: '366.js (US)', count: '649 recs', save: '-99.0%' },
      { mid: '367.js (US)', count: '3,729 recs', save: '-94.2%' },
      { mid: '538.js (MH)', count: '1,120 recs', save: '-98.3%' },
      { mid: '636.js (LR)', count: '1,485 recs', save: '-97.7%' },
    ];
    shards.forEach((sh, idx) => {
      const sx = W * 0.07 + idx * (W * 0.218);
      const sy = r2Y + 38;
      drawRoundedBox(ctx, sx, sy, W * 0.205, H * 0.16, 4, '#0b1928', '#C99A49', 1);
      ctx.fillStyle = '#EDEAE2';
      ctx.font = '700 11px monospace';
      ctx.fillText(sh.mid, sx + 10, sy + 20);
      ctx.fillStyle = '#C99A49';
      ctx.font = '10.5px monospace';
      ctx.fillText(sh.count, sx + 10, sy + 40);
      ctx.fillStyle = '#2EC47A';
      ctx.font = '700 11px monospace';
      ctx.fillText(`${sh.save} scans`, sx + 10, sy + 59);
    });
    ctx.restore();
  }

  // Row 3: Modern O(1) Hash Map
  if (s3 > 0.02) {
    ctx.save();
    ctx.globalAlpha = s3;
    const r3Y = H * 0.72;
    drawRoundedBox(ctx, W * 0.05, r3Y, W * 0.9, H * 0.2, 5, '#07111b', 'rgba(46,196,122,0.6)', 1.2);
    ctx.fillStyle = '#2EC47A';
    ctx.font = '700 12px monospace';
    ctx.fillText(
      'TODAY · O(1) IN-MEMORY Map<MMSI, VesselMeta> / EMBEDDED SQLITE INDEX',
      W * 0.07,
      r3Y + 24,
      W * 0.86
    );
    drawRoundedBox(ctx, barX, r3Y + 38, 10, 20, 2, '#2EC47A', '#2EC47A', 1);
    ctx.fillStyle = '#EDEAE2';
    ctx.font = '600 11.5px monospace';
    ctx.fillText('1 hash lookup (0.002 ms) — 99.998% fewer comparisons', barX + 20, r3Y + 53, W * 0.8);
    ctx.restore();
  }
}

export function ManimFigure({ id, videoSrc, scene, title, caption }: ManimFigureProps) {
  const resolvedScene: ProofSceneType = useMemo(() => {
    if (scene) return scene;
    if (videoSrc?.includes('ais-bit-unpack')) return 'ais-bit-unpack';
    if (videoSrc?.includes('mid-shard-lookup')) return 'mid-shard-lookup';
    return 'mercator-to-ar';
  }, [scene, videoSrc]);

  const config = SCENE_CONFIG[resolvedScene];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0); // 0..1

  const playingRef = useRef<boolean>(true);
  const progressRef = useRef<number>(0);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    let rafId = 0;
    let lastMs = performance.now();
    let lastUiSyncMs = 0;

    // Fixed 800x450 virtual coordinate system (16:9) rendered at Retina 2x (1600x900)
    const VIRTUAL_W = 800;
    const VIRTUAL_H = 450;

    const drawFrame = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      if (playingRef.current) {
        progressRef.current = (progressRef.current + dt / config.durationSec) % 1;
        if (nowMs - lastUiSyncMs > 90) {
          lastUiSyncMs = nowMs;
          setProgress(progressRef.current);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const backingW = VIRTUAL_W * dpr;
        const backingH = VIRTUAL_H * dpr;

        if (canvas.width !== backingW || canvas.height !== backingH) {
          canvas.width = backingW;
          canvas.height = backingH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = '#071019';
          ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

          if (resolvedScene === 'mercator-to-ar') {
            renderMercatorScene(ctx, VIRTUAL_W, VIRTUAL_H, progressRef.current);
          } else if (resolvedScene === 'ais-bit-unpack') {
            renderBitUnpackScene(ctx, VIRTUAL_W, VIRTUAL_H, progressRef.current);
          } else {
            renderShardLookupScene(ctx, VIRTUAL_W, VIRTUAL_H, progressRef.current);
          }
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [resolvedScene, config.durationSec]);

  const togglePlay = () => {
    setPlaying((prev) => {
      const next = !prev;
      playingRef.current = next;
      return next;
    });
  };

  const replay = () => {
    progressRef.current = 0;
    setProgress(0);
    playingRef.current = true;
    setPlaying(true);
  };

  const scrubTo = (nextNorm: number) => {
    const clamped = clamp01(nextNorm);
    progressRef.current = clamped;
    setProgress(clamped);
  };

  const activeStageIdx = (() => {
    let idx = 0;
    for (let i = 0; i < config.stages.length; i++) {
      if (progress >= config.stages[i].startNorm) idx = i;
    }
    return idx;
  })();

  const cleanTitle = title.replace(/^PRE-RENDERED\s+/i, 'INTERACTIVE ');

  return (
    <figure className={`instrument-frame ${styles.figure}`} id={id}>
      <div className={styles.headerBar}>
        <span className={`mono ${styles.title}`}>{cleanTitle}</span>
        <div className={styles.controls}>
          <button
            type="button"
            id={`${id}-toggle-btn`}
            className={`mono ${styles.ctrlBtn}`}
            onClick={togglePlay}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            id={`${id}-replay-btn`}
            className={`mono ${styles.ctrlBtn}`}
            onClick={replay}
          >
            Replay ↺
          </button>
        </div>
      </div>

      <div className={styles.canvasWrap} onClick={togglePlay} title="Click to pause or resume animation">
        <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={cleanTitle} />
      </div>

      <div className={styles.scrubberBar}>
        <div className={styles.stagePills} role="group" aria-label="Derivation steps">
          {config.stages.map((st, idx) => (
            <button
              key={st.label}
              type="button"
              id={`${id}-stage-${idx + 1}`}
              className={`mono ${styles.stagePill} ${
                idx === activeStageIdx ? styles.stagePillActive : ''
              }`}
              onClick={() => scrubTo(st.startNorm + 0.02)}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className={styles.sliderWrap}>
          <input
            id={`${id}-scrub-slider`}
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onInput={(e) => scrubTo(Number((e.target as HTMLInputElement).value) / 100)}
            onChange={(e) => scrubTo(Number(e.target.value) / 100)}
            className={styles.timeSlider}
            aria-label="Scrub mathematical animation timeline"
          />
          <span className={`mono ${styles.timeReadout}`}>
            {(progress * config.durationSec).toFixed(1)}s / {config.durationSec.toFixed(1)}s
          </span>
        </div>
      </div>

      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}
