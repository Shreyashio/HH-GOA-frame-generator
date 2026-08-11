/* Visual QA harness for the frame + card — renders to PNGs we can eyeball.
   Not part of the app; node-only via `npm run preview:frame`. */
import { createCanvas } from "canvas";
import { writeFileSync } from "fs";
import { drawPfpScene, PhotoTransform } from "../lib/render";
import { drawCardScene, CARD_W, CARD_H } from "../lib/card";
import { frameGeom } from "../lib/frame";

function makeTestImage(w: number, h: number) {
  const img = createCanvas(w, h);
  const c = img.getContext("2d");
  // sunrise silhouette: ember horizon -> rose -> deep violet -> near black
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#FF6B35");
  sky.addColorStop(0.4, "#FF4D6D");
  sky.addColorStop(0.62, "#3B2055");
  sky.addColorStop(0.78, "#171024");
  sky.addColorStop(1, "#0A0A0A");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // sun disc on the horizon
  c.fillStyle = "#FFD9C2";
  c.beginPath();
  c.arc(w * 0.62, h * 0.52, w * 0.07, 0, Math.PI * 2);
  c.fill();

  // head + shoulders silhouette (slightly off-center to test pan)
  c.fillStyle = "#0A0A0A";
  c.beginPath();
  c.arc(w * 0.62, h * 0.4, w * 0.13, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(w * 0.62, h * 0.72, w * 0.18, h * 0.24, 0, 0, Math.PI * 2);
  c.fill();
  return img;
}

function renderFrame(name: string, image: ReturnType<typeof makeTestImage>, t: PhotoTransform, size = 1080) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  drawPfpScene(ctx, size, image as unknown as CanvasImageSource, { viewSize: size, ...t });
  writeFileSync(`/tmp/opencode/${name}.png`, canvas.toBuffer("image/png"));
  console.log(`wrote /tmp/opencode/${name}.png`);
}

function renderCard(
  name: string,
  image: ReturnType<typeof makeTestImage>,
  t: PhotoTransform,
  data?: { name: string; stack: string; title: string }
) {
  const canvas = createCanvas(CARD_W, CARD_H);
  const ctx = canvas.getContext("2d");
  drawCardScene(ctx, image as unknown as CanvasImageSource, { viewSize: 360, ...t }, data ?? {
    name: "Ada Lovelace",
    stack: "solidity · zk · react",
    title: "ZK Tinkerer",
  });
  writeFileSync(`/tmp/opencode/${name}.png`, canvas.toBuffer("image/png"));
  console.log(`wrote /tmp/opencode/${name}.png`);
}

const img = makeTestImage(1200, 1600);

renderFrame("frame-center", img, { scale: 1, offsetX: 0, offsetY: 0 });
renderFrame("frame-pan", img, { scale: 1.35, offsetX: -160, offsetY: -60 });
renderFrame("frame-small", img, { scale: 1, offsetX: 0, offsetY: 0 }, 500);
renderCard("card-full", img, { scale: 1, offsetX: 0, offsetY: 0 });
renderCard("card-empty", img, { scale: 1, offsetX: 0, offsetY: 0 }, { name: "", stack: "", title: "" });

const g = frameGeom(1080);
console.log("frame geom", g);
