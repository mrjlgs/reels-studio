# Reels Studio — instructions for Claude

This repo makes animated Instagram Reels with Remotion (React → MP4).
Remotion's official Agent Skills are in `.claude/skills/` — load
`remotion-best-practices` before writing or editing any composition.

## Reel spec (always)
- Canvas 1080×1920, 30 fps, H.264 MP4, yuv420p. Constants live in `src/brand.ts` (`REEL`).
- Length 7–30 s unless asked otherwise. Shorter loops well and rewatches count.
- Hook in the first 1.5 s: big kinetic text, motion on frame 0 — never a blank or static start.
- Keep text and faces inside the safe area (`<SafeArea>` / `REEL.safe`):
  top 250 px, bottom 420 px, right 170 px are covered by Instagram's UI.
  Toggle `showSafeZones` in Studio to check.
- Minimum text size 48 px; headlines 110–170 px. One idea per scene.

## Style rules
- Colors and fonts come only from `brand` in `src/brand.ts`. No hard-coded hex values in scenes.
- Animate with `useCurrentFrame()` + `interpolate()` / springs. Never CSS transitions or keyframes.
- Ease everything (`Easing.bezier(0.16, 1, 0.3, 1)` or springs); no linear movement except progress bars.
- Stagger entrances 2–4 frames apart; give each scene ≥ 2.5 s of readable hold time.
- Something should always be moving (see `LivingBackground`) so frames never freeze.
- Fonts are local files in `public/fonts` (loaded with `@remotion/fonts`) — don't use `@remotion/google-fonts`.

## Workflow
1. New reel = new composition in `src/`, registered in `src/Root.tsx`, with a zod `schema`
   so text is editable in Studio. Reuse pieces from `src/components.tsx`.
2. Check a few stills before a full render:
   `npx remotion still <Id> out/check.png --frame=<n>`
3. Render: `npm run render -- <Id>` (writes `out/<Id>.mp4`).
4. Look at the stills yourself (safe zones, overlap, cut-off text) before calling it done.
5. Don't commit `out/` — renders are build artifacts.

## Remaking a reel someone else posted
When the user shares a reel link, screenshot or recording to "make my own version",
use the `remake-reel` skill in `.claude/skills/remake-reel/`. Copy the format, never the
footage, reaction clips, audio or exact caption. The meme format
(caption + "Me:" + reaction) lives in `src/meme/MemeReel.tsx`; user clips go in `public/media/`.

## Motion-graphics skills (third-party, see `.claude/skills/THIRD_PARTY.md`)
- `cinetic` (Remotion kit + motion library) and `cinetic-studio` (directing, pacing, edit review)
- `motionmaxxing` (craft laws, eases measured from pro films, `look.py` / `lint.mjs` render review)
- `reanimate` (clone an animation from a video/gif/site frame by frame and verify it)
- Python helpers: `pip install -r requirements-motion.txt` (librosa for beats, skia, OpenCV);
  `requirements-captions.txt` for WhisperX word timings (large download).

Use them for direction, timing and review, but this file wins where they disagree:
reels stay 1080×1920 at 30 fps in this repo's Remotion project, with colors and fonts from
`src/brand.ts` (their defaults are 1920×1080 landscape with their own palettes/type rules).
Use `reanimate` to copy motion and timing only; the remake rules above still apply.

## Audio
Instagram music is best added in the app (licensed library). Only add audio files in
`public/audio/` if the user owns them, using `<Audio>` from `@remotion/media`.
