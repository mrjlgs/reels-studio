// One place for your brand look. Change these and every reel updates.
// Fonts live in public/fonts so renders work offline and in CI.
// To swap a font: drop the .woff2 in public/fonts and update below.
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const display = "Anton";
const body = "Inter";

loadFont({ family: display, url: staticFile("fonts/Anton-400.woff2"), weight: "400" });
loadFont({ family: body, url: staticFile("fonts/Inter-500.woff2"), weight: "500" });
loadFont({ family: body, url: staticFile("fonts/Inter-800.woff2"), weight: "800" });

export const brand = {
  fonts: { display, body },
  colors: {
    bg: "#0E0E10",
    surface: "#1B1B20",
    text: "#F6F4EF",
    muted: "#A7A3A0",
    accent: "#FF5A36",
    accent2: "#FFD23F",
  },
  handle: "@yourhandle",
};

// Instagram Reel canvas and the areas covered by the app's UI.
export const REEL = {
  width: 1080,
  height: 1920,
  fps: 30,
  // Keep text and key visuals inside these insets (px).
  safe: { top: 250, bottom: 420, left: 70, right: 170 },
};
