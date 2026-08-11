const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

function generateFavicon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;
  const r  = size * 0.46;

  // Background: Deep Forest Green (#0A2818 -> #0F3D2E)
  ctx.fillStyle = "#0A2818";
  ctx.fillRect(0, 0, size, size);

  // Circular Forest Disc (#0F3D2E)
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0F3D2E";
  ctx.fill();

  // Outer Gold Border (#F2C230)
  ctx.strokeStyle = "#F2C230";
  ctx.lineWidth = size * 0.055;
  ctx.stroke();

  // Inner Cream Dashed Ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.strokeStyle = "#F5F0E1";
  ctx.lineWidth = size * 0.025;
  ctx.setLineDash([size * 0.06, size * 0.04]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Palm tree icon silhouette (Gold)
  ctx.strokeStyle = "#F2C230";
  ctx.fillStyle   = "#F2C230";
  ctx.lineCap     = "round";

  // Trunk
  const h = size * 0.28;
  const trunkX = cx;
  const trunkY = cy + h * 0.2;
  ctx.lineWidth = size * 0.035;
  ctx.beginPath();
  ctx.moveTo(trunkX, trunkY);
  ctx.quadraticCurveTo(trunkX + h * 0.1, trunkY - h * 0.5, trunkX + h * 0.15, trunkY - h);
  ctx.stroke();

  const topX = trunkX + h * 0.15;
  const topY = trunkY - h;

  // Fronds
  ctx.lineWidth = size * 0.022;
  const angles = [-65, -35, 5, 38, 65];
  const lens   = [0.35, 0.45, 0.5, 0.45, 0.35].map(v => v * h);
  for (let i = 0; i < 5; i++) {
    const a = (angles[i] - 90) * (Math.PI / 180);
    const len = lens[i];
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * len * 0.5,
      topY + Math.sin(a) * len * 0.5 + len * 0.15,
      topX + Math.cos(a) * len,
      topY + Math.sin(a) * len + len * 0.2
    );
    ctx.stroke();
  }

  // गोवा Text (Pink #E8377A)
  ctx.fillStyle = "#E8377A";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${size * 0.24}px "Oswald", "Noto Sans Devanagari", sans-serif`;
  ctx.fillText("गोवा", cx, cy + size * 0.18);

  return canvas.toBuffer("image/png");
}

const appDir = path.join(__dirname, "..", "app");
const publicDir = path.join(__dirname, "..", "public");

if (!fs.existsSync(appDir)) fs.mkdirSync(appDir, { recursive: true });
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

const buf512 = generateFavicon(512);
const buf192 = generateFavicon(192);
const buf32  = generateFavicon(32);

fs.writeFileSync(path.join(appDir, "icon.png"), buf512);
fs.writeFileSync(path.join(appDir, "apple-icon.png"), buf192);
fs.writeFileSync(path.join(publicDir, "favicon.ico"), buf32);
fs.writeFileSync(path.join(publicDir, "icon.png"), buf512);
fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), buf192);

console.log("✅ Favicons generated successfully in app/ and public/!");
