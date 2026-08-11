/* Structural verification of rendered frames via pixel sampling.
   node-only QA. Usage: npx tsx scripts/analyze.ts */
import { createCanvas, loadImage } from "canvas";
import { readFileSync } from "fs";

function classify(r: number, g: number, b: number): string {
  const near = (t: [number, number, number], tol: number) =>
    Math.abs(r - t[0]) <= tol && Math.abs(g - t[1]) <= tol && Math.abs(b - t[2]) <= tol;
  if (near([255, 245, 230], 60)) return "S"; // sand/warm off-white
  if (near([255, 107, 53], 70)) return "E"; // ember
  if (near([255, 77, 109], 70)) return "R"; // rose
  if (near([46, 26, 71], 45)) return "V"; // violet
  if (near([20, 20, 23], 18) || near([10, 10, 10], 14)) return "#"; // night/raised
  if (r < 60 && g < 60 && b < 60) return "."; // dark subject
  return "+"; // photo pixels
}

function mapOf(file: string) {
  const img = loadImage(file);
  return img.then((im) => {
    const c = createCanvas(im.width, im.height);
    const ctx = c.getContext("2d");
    ctx.drawImage(im, 0, 0);
    const data = ctx.getImageData(0, 0, im.width, im.height).data;
    const grid: string[][] = [];
    const cell = 12; // sample every 12px
    for (let y = 0; y < im.height; y += cell) {
      const row: string[] = [];
      for (let x = 0; x < im.width; x += cell) {
        const i = (y * im.width + x) * 4;
        row.push(classify(data[i], data[i + 1], data[i + 2]));
      }
      grid.push(row);
    }
    return grid;
  });
}

function show(name: string, file: string, opts: { top?: number; bottom?: number } = {}) {
  mapOf(file).then((grid) => {
    const top = opts.top ?? 0;
    const bottom = opts.bottom ?? grid.length;
    console.log(`\n=== ${name} (${file}) cell=${12}px ===`);
    for (let y = top; y < Math.min(bottom, grid.length); y++) {
      console.log(grid[y].join(""));
    }
  });
}

async function main() {
  await show("frame-center", "/tmp/opencode/frame-center.png", { top: 0, bottom: 45 });
  await new Promise((r) => setTimeout(r, 50));
  await show("frame-center bottom", "/tmp/opencode/frame-center.png", { top: 45 });
  await show("frame-pan", "/tmp/opencode/frame-pan.png", { top: 30, bottom: 60 });
}

main().catch((e) => console.error(e));
