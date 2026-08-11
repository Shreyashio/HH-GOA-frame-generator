import type { PhotoTransform } from "./render";

export const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/* ═══════════════════════════════════════════════════
   RETRO TRAVEL PALETTE
   Forest green base · Cream surfaces · Gold accents · Pink pop
═══════════════════════════════════════════════════ */
export const PALETTE = {
  forest:      "#0F3D2E",
  darkForest:  "#0A2818",
  cream:       "#F5F0E1",
  creamDim:    "rgba(245,240,225,0.62)",
  creamFaint:  "rgba(245,240,225,0.22)",
  gold:        "#F2C230",
  goldDim:     "rgba(242,194,48,0.55)",
  goldFaint:   "rgba(242,194,48,0.18)",
  pink:        "#E8377A",
  // aliases kept for card.ts backward compat
  night:       "#0A2818",
  raised:      "#0F3D2E",
  ember:       "#F2C230",
  rose:        "#E8377A",
  violet:      "#0F3D2E",
  sand:        "#F5F0E1",
  muted:       "#8a9e94",
} as const;

export const SUNRISE: readonly [string, string, string] = [
  PALETTE.gold,
  PALETTE.pink,
  PALETTE.forest,
];

/* ═══════════════════════════════════════════════════
   GEOMETRY
═══════════════════════════════════════════════════ */
export interface FrameGeom {
  c: number;
  rOuter: number;
  rInner: number;
  ringMid: number;
}

/** Full-size ring — fills the square canvas for the Cropper preview */
export function frameGeom(size: number): FrameGeom {
  const c = size / 2;
  const rOuter = c - size * 0.0074;
  const rInner = c - size * 0.0704;
  return { c, rOuter, rInner, ringMid: (rOuter + rInner) / 2 };
}

/** Smaller ring used inside the full profile card (leaves room for text below) */
export interface CardFrameGeom {
  cx: number;
  cy: number;
  rOuter: number;
  rInner: number;
  ringMid: number;
}

export function cardFrameGeom(size: number): CardFrameGeom {
  const cx = size / 2;
  const cy = size * 0.33;
  const rOuter = size * 0.245;
  const rInner = rOuter - size * 0.044;
  return { cx, cy, rOuter, rInner, ringMid: (rOuter + rInner) / 2 };
}

/* ═══════════════════════════════════════════════════
   ILLUSTRATION HELPERS
═══════════════════════════════════════════════════ */

/** 4-point diamond sparkle star */
function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number, color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  for (let arm = 0; arm < 4; arm++) {
    ctx.save();
    ctx.rotate((arm * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.22, r * 0.22);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.22, r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Simple palm silhouette — side: +1 leans right, -1 leans left */
function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, h: number,
  side: 1 | -1, color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Trunk
  ctx.lineWidth = Math.max(1.5, h * 0.055);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + side * h * 0.08, y - h * 0.55, x + side * h * 0.14, y - h);
  ctx.stroke();

  const topX = x + side * h * 0.14;
  const topY = y - h;

  // Fronds
  ctx.lineWidth = Math.max(1, h * 0.035);
  const angles = [-65, -35, 5, 38, 65].map((a) => a * side);
  const lens   = [0.33, 0.42, 0.48, 0.42, 0.33].map((r) => r * h);
  for (let i = 0; i < 5; i++) {
    const a = (angles[i] - 90) * DEG;
    const len = lens[i];
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * len * 0.5,
      topY + Math.sin(a) * len * 0.5 + len * 0.12,
      topX + Math.cos(a) * len,
      topY + Math.sin(a) * len + len * 0.18
    );
    ctx.stroke();
  }
  ctx.restore();
}

/** Perforated postage stamp with "GOA / INDIA" label */
function drawPostageStamp(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number
) {
  const perf = 7;
  const pr = Math.min(w, h) * 0.07;

  ctx.save();
  // Fill
  ctx.fillStyle = "rgba(242,194,48,0.10)";
  ctx.beginPath();
  ctx.roundRect(x + pr, y + pr, w - pr * 2, h - pr * 2, 3);
  ctx.fill();

  // Border
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + pr, y + pr, w - pr * 2, h - pr * 2, 3);
  ctx.stroke();

  // Perforations
  ctx.fillStyle = PALETTE.forest;
  const pSize = pr * 0.65;
  for (let i = 0; i <= perf; i++) {
    const pct = i / perf;
    const px2 = x + pct * w;
    const py2 = y + pct * h;
    ctx.beginPath(); ctx.arc(px2, y,     pSize, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(px2, y + h, pSize, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x,     py2, pSize, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w, py2, pSize, 0, TAU); ctx.fill();
  }

  // Text
  const innerX = x + pr;
  const innerW = w - pr * 2;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${h * 0.22}px "Oswald", sans-serif`;
  ctx.fillText("GOA", innerX + innerW / 2, y + h * 0.38);
  ctx.font = `600 ${h * 0.16}px "Oswald", sans-serif`;
  ctx.fillText("INDIA", innerX + innerW / 2, y + h * 0.62);
  drawStar(ctx, innerX + innerW / 2, y + h * 0.84, h * 0.07, PALETTE.gold);
  ctx.restore();
}

/** Stacked signpost arrows: BUILD · SHIP · REPEAT */
function drawSignpost(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, size: number
) {
  ctx.save();
  const labels = ["BUILD", "SHIP", "REPEAT"];
  const sw = size * 0.9;
  const sh = size * 0.22;
  const gap = size * 0.055;
  const arrow = size * 0.14;

  // Post
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = size * 0.055;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.55);
  ctx.lineTo(x, y + size * 0.55);
  ctx.stroke();

  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const sy = y - size * 0.38 + i * (sh + gap);
    const dir = i % 2 === 0 ? 1 : -1;
    const sx = x - sw / 2 + (dir === 1 ? arrow : 0);
    const aw = sw - arrow;

    ctx.fillStyle = "rgba(242,194,48,0.14)";
    ctx.strokeStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + aw, sy);
    ctx.lineTo(sx + aw + dir * arrow, sy + sh / 2);
    ctx.lineTo(sx + aw, sy + sh);
    ctx.lineTo(sx, sy + sh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${sh * 0.52}px "Oswald", sans-serif`;
    ctx.fillText(labels[i], sx + aw / 2, sy + sh / 2);
  }
  ctx.restore();
}

/* ═══════════════════════════════════════════════════
   LOGO BADGE (Bolder, prominent top badge)
═══════════════════════════════════════════════════ */
export function drawLogoBadge(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number, radius: number
) {
  ctx.save();

  // Outer gold glow halo
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, radius * 1.25);
  halo.addColorStop(0, "rgba(242,194,48,0.40)");
  halo.addColorStop(1, "rgba(242,194,48,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.25, 0, TAU);
  ctx.fill();

  // Background disc
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fillStyle = PALETTE.darkForest;
  ctx.fill();

  // Bolder Gold outer ring
  ctx.lineWidth = radius * 0.16;
  ctx.strokeStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - radius * 0.08, 0, TAU);
  ctx.stroke();

  // Small star accents at 4 cardinal points on the badge ring
  for (let d = 0; d < 4; d++) {
    const a = (d * 90 + 45) * DEG;
    const sr = radius - radius * 0.08;
    drawStar(ctx, cx + Math.cos(a) * sr, cy + Math.sin(a) * sr, radius * 0.09, PALETTE.gold);
  }

  // गोवा (pink, bolder)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.pink;
  ctx.font = `700 ${radius * 0.46}px "Oswald", "Noto Sans Devanagari", sans-serif`;
  ctx.fillText("गोवा", cx, cy - radius * 0.16);

  // "BUILDER" (cream, bold caps)
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `700 ${radius * 0.24}px "Oswald", sans-serif`;
  ctx.fillText("BUILDER", cx, cy + radius * 0.32);

  ctx.restore();
}

/* ═══════════════════════════════════════════════════
   ARC TEXT (clean tangent rotation along bottom arc)
═══════════════════════════════════════════════════ */
export function drawArcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number, cy: number, radius: number,
  startDeg: number, endDeg: number,
  font: string, color: string
) {
  const n = text.length;
  if (n < 1) return;
  const start = startDeg * DEG;
  const end = endDeg * DEG;
  const step = n > 1 ? (end - start) / (n - 1) : 0;

  ctx.save();
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < n; i++) {
    const a = start + i * step;
    const px = cx + radius * Math.cos(a);
    const py = cy + radius * Math.sin(a);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a - Math.PI / 2);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/* ═══════════════════════════════════════════════════
   RING CORE (shared between Cropper ring and card ring)
   cx, cy = center; rOuter, rInner = radii; size = canvas size for scaling
═══════════════════════════════════════════════════ */
function drawRetroRing(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  rOuter: number, rInner: number,
  size: number
) {
  const ringMid = (rOuter + rInner) / 2;
  const ringW   = rOuter - rInner;

  // ── Gold glow halo ──
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter * 1.14);
  halo.addColorStop(0,    "rgba(15,61,46,0)");
  halo.addColorStop(0.45, "rgba(242,194,48,0.28)");
  halo.addColorStop(0.85, "rgba(242,194,48,0.10)");
  halo.addColorStop(1,    "rgba(242,194,48,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter * 1.14, 0, TAU);
  ctx.fill();
  ctx.restore();

  // ── Ring band: forest fill ──
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, 0, TAU);
  ctx.arc(cx, cy, rInner, 0, TAU, true);
  ctx.closePath();
  ctx.fillStyle = PALETTE.forest;
  ctx.fill();

  // Gold outer stroke
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, 0, TAU);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = Math.max(2, size * 0.005);
  ctx.stroke();

  // Cream dashed inner stroke
  ctx.setLineDash([Math.max(4, size * 0.018), Math.max(2, size * 0.009)]);
  ctx.beginPath();
  ctx.arc(cx, cy, rInner + Math.max(2, size * 0.006), 0, TAU);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = Math.max(1, size * 0.0025);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ── Illustrations inside ring band ──

  // Palms at 9 o'clock (left) and 3 o'clock (right)
  const palmH = ringW * 1.35;
  const lx = cx + Math.cos(Math.PI) * ringMid;
  const rx = cx + Math.cos(0) * ringMid;
  const palmY = cy + palmH * 0.28;
  drawPalmTree(ctx, lx, palmY, palmH, -1, "rgba(245,240,225,0.20)");
  drawPalmTree(ctx, rx, palmY, palmH,  1, "rgba(245,240,225,0.20)");

  // Sparkle stars at 45° and 315° (upper left/right)
  for (const deg of [45, 315]) {
    const sx = cx + Math.cos(deg * DEG) * ringMid;
    const sy = cy + Math.sin(deg * DEG) * ringMid;
    drawStar(ctx, sx, sy, ringW * 0.21, "rgba(242,194,48,0.62)");
  }

  // Postage stamp at ~38° (upper right quadrant of ring)
  {
    const sa = 38 * DEG;
    const scx = cx + Math.cos(sa) * ringMid;
    const scy = cy + Math.sin(sa) * ringMid;
    const sw = ringW * 0.92;
    const sh = ringW * 0.76;
    drawPostageStamp(ctx, scx - sw / 2, scy - sh / 2, sw, sh);
  }

  // Signpost at ~142° (upper left quadrant)
  {
    const sa = 142 * DEG;
    const scx = cx + Math.cos(sa) * ringMid;
    const scy = cy + Math.sin(sa) * ringMid;
    drawSignpost(ctx, scx, scy, ringW * 0.88);
  }

  // ── Bolder Logo badge at 12 o'clock ──
  const badgeR = size * 0.054;
  drawLogoBadge(ctx, cx, cy - rOuter + badgeR * 0.35, badgeR);

  // Bottom star accent
  drawStar(ctx, cx, cy + ringMid, ringW * 0.22, PALETTE.gold);

  // ── Gold inner hairline ──
  ctx.save();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = Math.max(1.5, size * 0.0038);
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/* ═══════════════════════════════════════════════════
   drawPfpFrame  (used by Cropper live preview via render.ts)
   Full-size ring: photo fills the circle, ring is the border.
═══════════════════════════════════════════════════ */
export function drawPfpFrame(ctx: CanvasRenderingContext2D, size: number) {
  const { c, rOuter, rInner } = frameGeom(size);
  drawRetroRing(ctx, c, c, rOuter, rInner, size);
}

/* ═══════════════════════════════════════════════════
   drawFullProfileCard  (export + FramePreview right panel)
   Complete 1080×1080 card: bg + photo circle + ring + name + role + stats
═══════════════════════════════════════════════════ */
export function drawFullProfileCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  image: CanvasImageSource,
  transform: PhotoTransform,
  data: { name: string; title: string; stack?: string }
) {
  const { cx, cy, rOuter, rInner } = cardFrameGeom(size);

  // ── Background ──
  _drawProfileBg(ctx, size);

  // ── Photo clipped to circle ──
  const imgW = (image as unknown as { width: number }).width;
  const imgH = (image as unknown as { height: number }).height;
  if (imgW && imgH) {
    // Scale the user's authored pan/zoom from Cropper space to card space
    const cropperRInner = frameGeom(transform.viewSize || size).rInner;
    const scl = rInner / cropperRInner;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rInner, 0, TAU);
    ctx.clip();
    const cover = Math.max((rInner * 2) / imgW, (rInner * 2) / imgH);
    const dw = imgW * cover * transform.scale;
    const dh = imgH * cover * transform.scale;
    const dx = cx - dw / 2 + transform.offsetX * scl;
    const dy = cy - dh / 2 + transform.offsetY * scl;
    ctx.drawImage(image, dx, dy, dw, dh);
    ctx.restore();
  }

  // ── Ring + illustrations ──
  drawRetroRing(ctx, cx, cy, rOuter, rInner, size);

  // ── Name · role pill · stack · stat rows ──
  _drawProfileText(ctx, size, cx, cy + rOuter, data);
}

function _drawProfileBg(ctx: CanvasRenderingContext2D, size: number) {
  const FONT_MONO = `"JetBrains Mono", "IBM Plex Mono", monospace`;

  // Base gradient
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0,   PALETTE.darkForest);
  bg.addColorStop(0.5, PALETTE.forest);
  bg.addColorStop(1,   PALETTE.darkForest);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Outer gold border
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = size * 0.003;
  ctx.strokeRect(size * 0.028, size * 0.028, size * 0.944, size * 0.944);

  // Inner cream hairline
  ctx.strokeStyle = "rgba(245,240,225,0.12)";
  ctx.lineWidth = size * 0.0015;
  ctx.strokeRect(size * 0.038, size * 0.038, size * 0.924, size * 0.924);

  // Corner star clusters
  const cs: [number, number][] = [
    [size * 0.055, size * 0.055],
    [size * 0.945, size * 0.055],
    [size * 0.055, size * 0.945],
    [size * 0.945, size * 0.945],
  ];
  for (const [x, y] of cs) {
    drawStar(ctx, x, y, size * 0.016, PALETTE.goldFaint);
    drawStar(ctx, x + size * 0.022, y - size * 0.010, size * 0.009, PALETTE.creamFaint);
    drawStar(ctx, x - size * 0.016, y + size * 0.013, size * 0.007, PALETTE.creamFaint);
  }

  // Corner bracket marks
  ctx.strokeStyle = "rgba(242,194,48,0.35)";
  ctx.lineWidth = size * 0.002;
  const bm = size * 0.038;
  for (const [bx, by, sx, sy] of [
    [size * 0.028, size * 0.028,  1,  1],
    [size * 0.972, size * 0.028, -1,  1],
    [size * 0.028, size * 0.972,  1, -1],
    [size * 0.972, size * 0.972, -1, -1],
  ] as [number, number, number, number][]) {
    ctx.beginPath();
    ctx.moveTo(bx + sx * bm, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + sy * bm);
    ctx.stroke();
  }

  // Subtle event label in top-left
  ctx.fillStyle = "rgba(242,194,48,0.30)";
  ctx.font = `500 ${size * 0.018}px ${FONT_MONO}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("GOA, INDIA  ·  OCT 28–31, 2026", size * 0.055, size * 0.055);

  // 2:47 PM STUDIO top-right
  ctx.textAlign = "right";
  ctx.fillText("2:47 PM STUDIO", size * 0.945, size * 0.055);
}

function _drawProfileText(
  ctx: CanvasRenderingContext2D,
  size: number,
  cx: number,
  ringBottom: number,
  data: { name: string; title: string; stack?: string }
) {
  const FONT_DISPLAY = `"Oswald", "Noto Sans Devanagari", "Helvetica Neue", Arial, sans-serif`;
  const FONT_MONO    = `"JetBrains Mono", "IBM Plex Mono", monospace`;
  
  let y = ringBottom + size * 0.028;

  // ── Name ──
  const rawName = (data.name || "").trim() || "BUILDER";
  const name = rawName.toUpperCase().slice(0, 22);
  ctx.textAlign    = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle    = PALETTE.cream;
  const nameSzBase = size * 0.062;
  const nameSz     = Math.min(nameSzBase, nameSzBase * (12 / Math.max(name.length, 12)));
  ctx.font         = `700 ${nameSz}px ${FONT_DISPLAY}`;
  ctx.fillText(name, cx, y + nameSz * 0.85);
  y += nameSz * 1.15;

  // ── Role pill ──
  const role   = (data.title || "BUILDER").toUpperCase();
  const pillH  = size * 0.040;
  ctx.font     = `700 ${pillH * 0.50}px ${FONT_DISPLAY}`;
  const pillW  = ctx.measureText(role).width + pillH * 1.6;
  const pillX  = cx - pillW / 2;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(pillX, y, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.fillStyle    = PALETTE.darkForest;
  ctx.textBaseline = "middle";
  ctx.fillText(role, cx, y + pillH / 2);
  y += pillH + size * 0.022;

  // ── Stack Line (User input) ──
  const userStack = (data.stack || "").trim();
  if (userStack) {
    ctx.fillStyle    = PALETTE.cream;
    ctx.font         = `500 ${size * 0.024}px ${FONT_MONO}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillText(userStack.slice(0, 42), cx, y);
    y += size * 0.035;
  }

  // ── Gold divider rule ──
  ctx.strokeStyle = "rgba(242,194,48,0.35)";
  ctx.lineWidth   = size * 0.002;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.22, y);
  ctx.lineTo(cx + size * 0.22, y);
  ctx.stroke();
  y += size * 0.025;

  // ── Ticket Stat Rows ──
  const labelSz = size * 0.018;
  const valSz   = size * 0.024;

  const rows = [
    { label: "PASSENGER",    value: (data.name || "BUILDER").toUpperCase() },
    { label: "ROLE & STACK", value: (data.stack ? `${data.title} · ${data.stack}` : data.title).toUpperCase() },
    { label: "EVENT",        value: "OCT 28–31, 2026  ·  GOA, INDIA" },
  ];

  ctx.textAlign = "center";
  for (const { label, value } of rows) {
    ctx.fillStyle    = PALETTE.goldDim;
    ctx.font         = `500 ${labelSz}px ${FONT_MONO}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(label, cx, y + labelSz);
    y += labelSz * 1.15;

    ctx.fillStyle    = PALETTE.cream;
    ctx.font         = `600 ${valSz}px ${FONT_DISPLAY}`;
    ctx.fillText(value.slice(0, 38), cx, y + valSz);
    y += valSz * 1.45;
  }

  // ── Footer hashtag ──
  ctx.fillStyle    = "rgba(242,194,48,0.50)";
  ctx.font         = `500 ${size * 0.018}px ${FONT_MONO}`;
  ctx.textAlign    = "center";
  ctx.textBaseline = "alphabetic";
}
