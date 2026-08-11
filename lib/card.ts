import { TAU, PALETTE, SUNRISE, drawLogoBadge } from "./frame";
import type { PhotoTransform } from "./render";

export interface CardData {
  name: string;
  stack: string;
  title: string;
}

export const CARD_W = 1080;
export const CARD_H = 1350;

export const EVENT_TAG = "GOA, INDIA · 28–31 OCT 2026";
export const STUDIO_TAG = "2:47 PM STUDIO";

const FONT_DISPLAY = `"Oswald", "Noto Sans Devanagari", "Helvetica Neue", Arial, sans-serif`;
const FONT_MONO = `"IBM Plex Mono", ui-monospace, monospace`;

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Left-aligned tracked-out caps (latin only — never split Devanagari). */
function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number
) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + tracking;
  }
}

function drawSunriseHairline(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, width: number) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, PALETTE.ember);
  g.addColorStop(0.55, PALETTE.rose);
  g.addColorStop(1, PALETTE.violet);
  ctx.strokeStyle = g;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.save();
  roundRectPath(ctx, 0, 0, CARD_W, CARD_H, 56);
  ctx.clip();

  // near-black dominant surface
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, "#121116");
  bg.addColorStop(0.55, "#0A0A0A");
  bg.addColorStop(1, "#0A0A0A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // sunrise glow, top-right
  const glow = ctx.createRadialGradient(860, 60, 0, 860, 60, 760);
  glow.addColorStop(0, "rgba(255,77,109,0.22)");
  glow.addColorStop(0.45, "rgba(255,107,53,0.10)");
  glow.addColorStop(1, "rgba(46,26,71,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // deep violet wash bottom-left
  const violet = ctx.createRadialGradient(140, CARD_H - 80, 0, 140, CARD_H - 80, 720);
  violet.addColorStop(0, "rgba(46,26,71,0.5)");
  violet.addColorStop(1, "rgba(46,26,71,0)");
  ctx.fillStyle = violet;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // faint circuit trace, top-right ("signal" motif)
  ctx.strokeStyle = "rgba(255,107,53,0.16)";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(768, 92);
  ctx.lineTo(852, 92);
  ctx.lineTo(874, 112);
  ctx.moveTo(820, 122);
  ctx.lineTo(902, 122);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,77,109,0.35)";
  ctx.beginPath();
  ctx.arc(874, 112, 6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  base: number,
  text: string,
  maxWidth: number,
  weight: string
): number {
  let size = base;
  ctx.font = `${weight} ${size}px ${FONT_DISPLAY}`;
  while (size > 24 && ctx.measureText(text).width > maxWidth) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${FONT_DISPLAY}`;
  }
  return size;
}

/** Wrap into at most `maxLines` lines, each <= maxWidth; returns lines + final font size. */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
  weight: string,
  maxLines: number
): { lines: string[]; size: number } {
  const size = fitFont(ctx, baseSize, text, maxWidth, weight);
  ctx.font = `${weight} ${size}px ${FONT_DISPLAY}`;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = trial;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = last + "…";
  }
  return { lines, size };
}

function drawPhotoBadge(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  transform: PhotoTransform
) {
  const x = 84;
  const y = 252;
  const side = 330;
  const imgW = (image as unknown as { width: number }).width;
  const imgH = (image as unknown as { height: number }).height;

  ctx.save();
  roundRectPath(ctx, x, y, side, side, 54);
  ctx.clip();

  const cover = Math.max(side / imgW, side / imgH);
  const dw = imgW * cover * transform.scale;
  const dh = imgH * cover * transform.scale;
  const px = side / (transform.viewSize || side);
  const dx = x + side / 2 - dw / 2 + transform.offsetX * px;
  const dy = y + side / 2 - dh / 2 + transform.offsetY * px;
  ctx.drawImage(image, dx, dy, dw, dh);

  // soft inner shadow toward the photo
  ctx.strokeStyle = "rgba(10,10,10,0.45)";
  ctx.lineWidth = 14;
  roundRectPath(ctx, x, y, side, side, 54);
  ctx.stroke();

  // sunrise gradient border
  const border = ctx.createLinearGradient(x, y, x + side, y + side);
  border.addColorStop(0, PALETTE.ember);
  border.addColorStop(0.55, PALETTE.rose);
  border.addColorStop(1, PALETTE.violet);
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  roundRectPath(ctx, x, y, side, side, 54);
  ctx.stroke();

  // hairline inside
  ctx.strokeStyle = "rgba(245,239,230,0.35)";
  ctx.lineWidth = 2;
  roundRectPath(ctx, x + 6, y + 6, side - 12, side - 12, 48);
  ctx.stroke();
  ctx.restore();
}

function drawHeader(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // mono breadcrumb
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.fillText("// hh_goa_2026 · frame.gen", 60, 78);

  // title + Devanagari accent
  ctx.fillStyle = PALETTE.sand;
  ctx.font = `600 84px ${FONT_DISPLAY}`;
  drawTracked(ctx, "GOA 2026", 60, 160, 8);
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `600 42px ${FONT_DISPLAY}`;
  ctx.fillText("गोवा", 470, 158);

  // meta row: event tag + studio credit
  ctx.font = `500 21px ${FONT_MONO}`;
  ctx.fillStyle = "rgba(245,239,230,0.72)";
  drawTracked(ctx, EVENT_TAG.toUpperCase(), 60, 200, 2.5);
  ctx.textAlign = "right";
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `500 19px ${FONT_MONO}`;
  drawTracked(ctx, STUDIO_TAG, 1020, 200, 2.5);
  ctx.textAlign = "left";

  drawSunriseHairline(ctx, 60, 1020, 230, 2.5);
}

function drawContent(ctx: CanvasRenderingContext2D, data: CardData) {
  const colX = 458;
  const colW = CARD_W - colX - 60; // ~562

  // tagline label
  ctx.fillStyle = "rgba(245,239,230,0.55)";
  ctx.font = `500 18px ${FONT_MONO}`;
  drawTracked(ctx, "LESS NOISE. MORE SIGNAL.", colX, 296, 2);

  const name = (data.name || "Builder").slice(0, 30);
  const nameWrap = wrapText(ctx, name, colW, 62, "600", 2);
  let y = 348;
  ctx.fillStyle = PALETTE.sand;
  for (const line of nameWrap.lines) {
    ctx.font = `600 ${nameWrap.size}px ${FONT_DISPLAY}`;
    ctx.fillText(line, colX, y);
    y += nameWrap.size * 1.08;
  }

  const title = (data.title || "Full-Stack Engineer").slice(0, 34);
  const titleSize = fitFont(ctx, 40, title, colW, "600");
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `600 ${titleSize}px ${FONT_DISPLAY}`;
  ctx.fillText(title, colX, y + 28);

  const stack = (data.stack || "").slice(0, 46);
  if (stack) {
    const stackSize = fitFont(ctx, 27, stack, colW, "500");
    ctx.fillStyle = "rgba(245,239,230,0.85)";
    ctx.font = `500 ${stackSize}px ${FONT_MONO}`;
    ctx.fillText(stack, colX, y + 82);
  }

  // divider between content and footer strip
  ctx.strokeStyle = "rgba(245,239,230,0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, CARD_H - 264);
  ctx.lineTo(CARD_W - 60, CARD_H - 264);
  ctx.stroke();
}

function drawFooterStrip(ctx: CanvasRenderingContext2D) {
  const y = CARD_H - 250;
  const h = 130;

  ctx.save();
  // dark raised panel
  roundRectPath(ctx, 60, y, CARD_W - 120, h, 32);
  ctx.fillStyle = PALETTE.raised;
  ctx.fill();
  ctx.strokeStyle = "rgba(245,239,230,0.1)";
  ctx.lineWidth = 2;
  roundRectPath(ctx, 60, y, CARD_W - 120, h, 32);
  ctx.stroke();
  // sunrise top hairline
  roundRectPath(ctx, 60, y, CARD_W - 120, h, 32);
  ctx.clip();
  drawSunriseHairline(ctx, 60, CARD_W - 60, y + 6, 3);

  // left: गोवा + HH GOA 2026
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = PALETTE.sand;
  ctx.font = `600 36px ${FONT_DISPLAY}`;
  ctx.fillText("गोवा", 92, y + 62);
  ctx.font = `600 40px ${FONT_DISPLAY}`;
  drawTracked(ctx, "HH GOA 2026", 172, y + 62, 3);

  ctx.fillStyle = PALETTE.ember;
  ctx.font = `500 18px ${FONT_MONO}`;
  drawTracked(ctx, STUDIO_TAG, 92, y + 98, 2);

  // right: hash tag + sunrise dot
  ctx.textAlign = "right";
  ctx.fillStyle = PALETTE.ember;
  ctx.font = `500 21px ${FONT_MONO}`;
  drawTracked(ctx, "#FRAMEINGOA", 988, y + 78, 1.5);
  ctx.textAlign = "left";

  // sunrise dot accent top-right
  const dot = ctx.createLinearGradient(948, y + 8, 1000, y + 34);
  dot.addColorStop(0, PALETTE.ember);
  dot.addColorStop(0.6, PALETTE.rose);
  dot.addColorStop(1, PALETTE.violet);
  ctx.fillStyle = dot;
  ctx.beginPath();
  ctx.arc(984, y + 22, 10, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * Render the Builder ID Card into a 1080x1350 design space. The caller is
 * responsible for scaling the context so this space maps onto the canvas.
 */
export function drawCardScene(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  transform: PhotoTransform,
  data: CardData
) {
  drawBackground(ctx);
  drawHeader(ctx);
  drawPhotoBadge(ctx, image, transform);
  drawContent(ctx, data);
  drawFooterStrip(ctx);
}

export { SUNRISE };
