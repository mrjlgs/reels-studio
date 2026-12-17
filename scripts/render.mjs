// Usage: node scripts/render.mjs <CompositionId>   |   node scripts/render.mjs --all
// Renders Instagram-ready MP4s into out/.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const args = process.argv.slice(2);
const chrome = ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
const browser = chrome ? [`--browser-executable=${chrome}`] : [];
const common = [
  "--codec=h264",
  "--crf=18",
  "--pixel-format=yuv420p",
  // bt709 = limited-range "TV" colour, what Instagram expects. Without it the
  // JPEG frames produce a full-range (yuvj420p) file that can shift colours.
  "--color-space=bt709",
  ...browser,
];

let ids = args.filter((a) => !a.startsWith("--"));
if (args.includes("--all") || ids.length === 0) {
  const out = execFileSync(
    "npx",
    ["remotion", "compositions", "--quiet", ...browser],
    { encoding: "utf8" },
  );
  // last line holds the ids; earlier lines can be warnings
  ids = out.trim().split("\n").pop().split(/\s+/).filter(Boolean);
}

for (const id of ids) {
  console.log(`\n▶ Rendering ${id}`);
  execFileSync("npx", ["remotion", "render", id, `out/${id}.mp4`, ...common], {
    stdio: "inherit",
  });
}
