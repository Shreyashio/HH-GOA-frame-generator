export const SITE_NAME = "HH Goa 2026";
export const SITE_DESC = "Hacker House Goa · frame generator for 247 elite builders";

export const CAPTION = "Just got my HH Goa 2026 frame 🌴🔥 #FrameInGoa — apply at hhgoa.com";

export const PFP_FILENAME    = "hhgoa2026-profile.png";
export const TEAM_FILENAME   = "hhgoa2026-team.png";
export const CARD_FILENAME   = "hhgoa2026-builder.png"; // kept for card.ts compat

/** Profile frame: 1080×1080 */
export const EXPORT_SIZE = 1080;
/** Team frame: 1200×630 */
export const TEAM_EXPORT = { width: 1200, height: 630 };
/** Builder ID card (legacy): 1080×1350 */
export const CARD_EXPORT = { width: 1080, height: 1350 };

export const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30 MB

export const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export function looksLikeHeic(file: File): boolean {
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.heic$/i.test(file.name) ||
    /\.heif$/i.test(file.name)
  );
}

/** Active output formats */
export type Format = "frame" | "team";

export const BUILDER_TITLES = [
  { value: "auto",      label: "Auto-pick for me",     keywords: [] },
  { value: "fullstack", label: "Full-Stack Engineer",   keywords: ["react","next","full","stack","node","javascript","typescript","js","ts","web","frontend","front","backend"] },
  { value: "zk",        label: "ZK Engineer",           keywords: ["zk","zero","knowledge","circom","proof","snark","crypto","zero-knowledge"] },
  { value: "defi",      label: "DeFi Engineer",         keywords: ["defi","swap","amm","yield","wallet","token","erc","ethereum","web3","solidity","smart"] },
  { value: "ai",        label: "AI Engineer",           keywords: ["ai","ml","llm","model","machine","gpt","genai","gen","agent","diffusion","neural","data"] },
  { value: "app",       label: "App Engineer",          keywords: ["app","mobile","ios","android","react native","flutter","swift","kotlin","ui","ux","design"] },
  { value: "protocol",  label: "Systems Engineer",      keywords: ["protocol","p2p","networking","tcp","ip","wire","server","infra","infrastructure","devops","rust","go ","golang","c++"] },
  { value: "hardware",  label: "Hardware Engineer",     keywords: ["hardware","sensor","iot","embedded","arduino","raspberry","esp","circuit","fpga","chip"] },
  { value: "oss",       label: "OSS Maintainer",        keywords: ["open","source","oss","linux","foss","rails","django","ruby","python","contributor"] },
  { value: "hacker",    label: "Terminal Operator",     keywords: ["terminal","cli","shell","bash","vim","neovim","linux","sysadmin","ops","security","ctf","hack"] },
] as const;

export type BuilderTitle = (typeof BUILDER_TITLES)[number];

export function pickBuilderTitle(stack: string, selection: string): string {
  const selected = BUILDER_TITLES.find((t) => t.value === selection);
  if (selection !== "auto" && selected) return selected.label;
  const s = stack.toLowerCase();
  for (const t of BUILDER_TITLES) {
    if (t.value === "auto") continue;
    if (t.keywords.some((k) => s.includes(k))) return t.label;
  }
  return "Full-Stack Engineer";
}
