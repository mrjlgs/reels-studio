# Reels Studio

Animated Instagram Reels made with code — built to be driven by Claude Code.

- **Remotion** (React → MP4) with Remotion's official Agent Skills in `.claude/skills/`
- **CLAUDE.md** with reel rules: 1080×1920, safe zones, hook timing, motion style
- **Brand kit** in `src/brand.ts` — colors, fonts, handle in one place
- **Reusable pieces** in `src/components.tsx` — kinetic words, living background, progress bar, safe-zone guide
- **TipsReel** template — hook → numbered tips → CTA, text editable in Studio
- **GitHub Action** that renders on every push to `main` and attaches the MP4s

## Use it with Claude Code
Open this repo in Claude Code (phone, web or terminal) and ask things like:

- "Make a 12-second reel: hook 'Stop scrolling', then 4 tips about sleep, CTA follow."
- "New template: a quote reel with the words appearing like a typewriter over a slow zoom."
- "Change the brand colors to navy and lime and re-render TipsReel."

Claude edits the code, checks stills, renders `out/<Id>.mp4`, and sends you the file.

## Locally
```bash
npm install
npm run dev            # Remotion Studio preview
npm run render -- TipsReel
npm run render:all
```

Fonts (Anton, Inter) are bundled under the SIL Open Font License — see `public/fonts`.
Remotion is free for individuals and companies of up to 3 people; larger teams need a
license: https://www.remotion.dev/docs/license
