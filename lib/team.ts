import type { PhotoTransform } from "./render";
import { TAU, PALETTE, drawLogoBadge } from "./frame";

/* ═══════════════════════════════════════════════════
   TEAM FRAME  1200 × 630
   Retro travel-poster aesthetic:
   · FOREST border/header/footer
   · CREAM card face
   · GOLD accents + dashed rings
   · PINK गोवा wordmark
═══════════════════════════════════════════════════ */

export const TEAM_W = 1200;
export const TEAM_H = 630;

const HEADER_H = 88;
const FOOTER_H = 66;
const CONTENT_H = TEAM_H - HEADER_H - FOOTER_H; // 476

const FONT_DISPLAY = `"Oswald", "Noto Sans Devanagari", "Helvetica Neue", Arial, sans-serif`;
const FONT_MONO    = `"JetBrains Mono", "IBM Plex Mono", monospace`;

export interface TeamMember {
  image: CanvasImageSource | null;
  transform: PhotoTransform;
  name: string;
}

/* ── geometry per member count ── */
function slotGeometry(n: number): { xs: number[]; r: number } {
  const cy = HEADER_H + CONTENT_H * 0.46;
  switch (n) {
    case 2:
      return { xs: [300, 900], r: 162 };
    case 3:
      return { xs: [200, 600, 1000], r: 133 };
    case 4:
    default:
      return { xs: [160, 435, 765, 1040], r: 106 };
  }
}

/* ═══════════════════════════════════════════════════
   BACKGROUND + FRAME
═══════════════════════════════════════════════════ */
function drawTeamBg(ctx: CanvasRenderingContext2D) {
  // CREAM base
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, TEAM_W, TEAM_H);

  // FOREST thick outer border
  ctx.strokeStyle = PALETTE.forest;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, TEAM_W - 14, TEAM_H - 14);

  // GOLD inner border
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, TEAM_W - 40, TEAM_H - 40);

  // Cream-on-cream faint dot grid in content area (subtle texture)
  ctx.fillStyle = "rgba(15,61,46,0.04)";
  for (let gx = 40; gx < TEAM_W - 40; gx += 28) {
    for (let gy = HEADER_H + 14; gy < HEADER_H + CONTENT_H - 14; gy += 28) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2, 0, TAU);
      ctx.fill();
    }
  }
}

/* ═══════════════════════════════════════════════════
   HEADER
═══════════════════════════════════════════════════ */
function drawTeamHeader(ctx: CanvasRenderingContext2D) {
  // FOREST bar
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 0, TEAM_W, HEADER_H);

  // Gold bottom hairline
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HEADER_H - 1);
  ctx.lineTo(TEAM_W, HEADER_H - 1);
  ctx.stroke();

  ctx.textAlign    = "center";
  ctx.textBaseline = "middle";
  const midY = HEADER_H / 2;

  // गोवा (PINK)
  ctx.fillStyle = PALETTE.pink;
  ctx.font      = `700 46px ${FONT_DISPLAY}`;
  const goaW    = ctx.measureText("गोवा").width;

  // "HACKER HOUSE GOA 2026" (CREAM)
  ctx.font         = `700 38px ${FONT_DISPLAY}`;
  const hhW        = ctx.measureText("HACKER HOUSE GOA 2026").width;
  const totalW     = goaW + 18 + hhW;
  const startX     = TEAM_W / 2 - totalW / 2;

  ctx.fillStyle = PALETTE.pink;
  ctx.font      = `700 46px ${FONT_DISPLAY}`;
  ctx.textAlign = "left";
  ctx.fillText("गोवा", startX, midY);

  ctx.fillStyle = PALETTE.cream;
  ctx.font      = `700 38px ${FONT_DISPLAY}`;
  ctx.fillText("HACKER HOUSE GOA 2026", startX + goaW + 18, midY);

  // Date pill on right
  const dateX = TEAM_W - 28;
  ctx.fillStyle    = PALETTE.gold;
  ctx.font         = `500 14px ${FONT_MONO}`;
  ctx.textAlign    = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("OCT 28–31 · GOA, INDIA", dateX, midY);
}

/* ═══════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════ */
function drawTeamFooter(ctx: CanvasRenderingContext2D) {
  const y = TEAM_H - FOOTER_H;

  // FOREST bar
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, y, TEAM_W, FOOTER_H);

  // Gold top hairline
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(0, y + 1);
  ctx.lineTo(TEAM_W, y + 1);
  ctx.stroke();

  ctx.fillStyle    = PALETTE.gold;
  ctx.font         = `500 16px ${FONT_MONO}`;
  ctx.textAlign    = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "#FRAMEINGOA  ·  HHGOA.COM  ·  HACKER HOUSE GOA 2026  ·  2:47 PM STUDIO",
    TEAM_W / 2,
    y + FOOTER_H / 2
  );
}

/* ═══════════════════════════════════════════════════
   PHOTO SLOTS
═══════════════════════════════════════════════════ */
function drawTeamPhotos(ctx: CanvasRenderingContext2D, members: TeamMember[]) {
  const n        = Math.min(Math.max(members.length, 1), 4);
  const { xs, r } = slotGeometry(n);
  const rInner    = Math.round(r * 0.845);
  const cy        = HEADER_H + CONTENT_H * 0.46;

  for (let i = 0; i < n; i++) {
    const m  = members[i] ?? { image: null, transform: { scale: 1, offsetX: 0, offsetY: 0, viewSize: 360 }, name: "" };
    const px = xs[i];

    // ── Photo ──
    if (m.image) {
      const imgW = (m.image as unknown as { width: number }).width;
      const imgH = (m.image as unknown as { height: number }).height;
      if (imgW && imgH) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, cy, rInner, 0, TAU);
        ctx.clip();
        const cover = Math.max((rInner * 2) / imgW, (rInner * 2) / imgH);
        const dw    = imgW * cover * m.transform.scale;
        const dh    = imgH * cover * m.transform.scale;
        const scl   = (rInner * 2) / (m.transform.viewSize || 360);
        const dx    = px - dw / 2 + m.transform.offsetX * scl;
        const dy    = cy - dh / 2 + m.transform.offsetY * scl;
        ctx.drawImage(m.image, dx, dy, dw, dh);
        ctx.restore();
      }
    } else {
      // Placeholder ghost circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, cy, rInner, 0, TAU);
      ctx.fillStyle = "rgba(15,61,46,0.10)";
      ctx.fill();
      // Camera icon hint
      ctx.fillStyle = "rgba(15,61,46,0.28)";
      ctx.font      = `${r * 0.38}px sans-serif`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("📷", px, cy);
      ctx.restore();
    }

    // ── Ring band: FOREST fill ──
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, cy, r, 0, TAU);
    ctx.arc(px, cy, rInner, 0, TAU, true);
    ctx.closePath();
    ctx.fillStyle = PALETTE.forest;
    ctx.fill();

    // Gold outer stroke
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth   = Math.max(2, r * 0.028);
    ctx.beginPath();
    ctx.arc(px, cy, r, 0, TAU);
    ctx.stroke();

    // Cream dashed inner stroke
    ctx.setLineDash([Math.max(3, r * 0.12), Math.max(1.5, r * 0.055)]);
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth   = Math.max(1, r * 0.018);
    ctx.beginPath();
    ctx.arc(px, cy, rInner + Math.max(2, r * 0.04), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small star accents in ring at 45/135/225/315°
    for (const deg of [45, 135, 225, 315]) {
      const a  = deg * (Math.PI / 180);
      const rm = (r + rInner) / 2;
      ctx.fillStyle = "rgba(242,194,48,0.55)";
      ctx.beginPath();
      ctx.arc(px + Math.cos(a) * rm, cy + Math.sin(a) * rm, r * 0.04, 0, TAU);
      ctx.fill();
    }

    // ── Bolder Goa Builder Logo badge at 12 o'clock (upper side) ──
    const badgeR = r * 0.22;
    drawLogoBadge(ctx, px, cy - r + badgeR * 0.35, badgeR);

    ctx.restore();

    // ── Name below ring ──
    const maxNameSz = Math.min(26, r * 0.178);
    const nameStr   = (m.name || "BUILDER").toUpperCase();
    ctx.font         = `700 ${maxNameSz}px ${FONT_DISPLAY}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle    = PALETTE.forest;
    ctx.fillText(nameStr.slice(0, 16), px, cy + r + Math.max(6, r * 0.06));
  }
}

/* ═══════════════════════════════════════════════════
   drawTeamCard  — public API
═══════════════════════════════════════════════════ */
export function drawTeamCard(ctx: CanvasRenderingContext2D, members: TeamMember[]) {
  drawTeamBg(ctx);
  drawTeamHeader(ctx);
  drawTeamFooter(ctx);
  drawTeamPhotos(ctx, members);
}

/* Placeholder when < 2 photos uploaded */
export function drawTeamPlaceholder(ctx: CanvasRenderingContext2D, totalSlots: number) {
  drawTeamBg(ctx);
  drawTeamHeader(ctx);
  drawTeamFooter(ctx);

  const n        = Math.max(totalSlots, 2);
  const { xs, r } = slotGeometry(n);
  const cy        = HEADER_H + CONTENT_H * 0.46;

  for (const px of xs) {
    // Ghost ring
    ctx.save();
    ctx.setLineDash([r * 0.14, r * 0.07]);
    ctx.strokeStyle = "rgba(15,61,46,0.25)";
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(px, cy, r, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle    = "rgba(15,61,46,0.22)";
    ctx.font         = `600 ${r * 0.22}px ${FONT_DISPLAY}`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ADD PHOTO", px, cy);
    ctx.restore();
  }
}
