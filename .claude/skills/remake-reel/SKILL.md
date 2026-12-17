---
name: remake-reel
description: Remake a reel the user sends (Instagram/TikTok link, screenshot or screen recording) as their own original version in this repo. Use whenever the user shares a reel and says "make my own version", "do one like this", "remake this", or just pastes a reel link.
---

# Remake a reel as the user's own version

The goal is to borrow the **format** (layout, text style, timing, joke structure),
never the content. The result must be something the user can post as their own.

## 1. Get the reference
- Instagram/TikTok links can't be fetched from here (blocked by the sites). If the user
  only sent a link, try WebFetch once; if it fails, ask for a **screenshot** (enough for
  layout) or a **screen recording** (needed for timing/motion). Don't keep retrying.
- Screen recording: put it in `/tmp/ref/` (never in `public/`), then pull frames to study
  timing: `ffmpeg -i ref.mp4 -vf fps=2,scale=360:-1 /tmp/ref/f_%03d.png` and view a few.

## 2. Break the format down (write this to the user in 3–5 bullets)
- Layout: where the caption, labels, reaction/media boxes sit.
- Text style: weight, outline, size, case, position.
- Beats: when each element appears, how long the punchline holds, total length.
- Joke structure, e.g. "When [relatable situation] / Me: [reaction]".

## 3. Rebuild it — originally
- Do NOT reuse the original's footage, reaction clip, faces, logo, handle, or audio, and
  don't copy the caption word for word. Movie/TV reaction clips are copyrighted — use the
  user's own clips, or the built-in animated versions.
- Write 3–5 **original** caption options in the same structure, tuned to the user's niche,
  and ask which to use (or pick the strongest if they said "just do it").
- If it's the caption + "Me:" + reaction format, use the `MemeReel` composition
  (`src/meme/MemeReel.tsx`): add a new `<Composition>` in `src/Root.tsx` with a new id and
  new defaultProps rather than editing the existing one.
- Otherwise build a new composition in `src/` following CLAUDE.md, reusing
  `src/components.tsx`.

## 4. User media
- Files the user attaches go in `public/media/` with simple names (`court.mp4`,
  `my-face.mp4`). Reference them as `media/court.mp4` in props.
- Trim/compress big clips first: `ffmpeg -i in.mov -t 15 -vf scale=1080:-2 -c:v libx264 -crf 22 -preset veryfast -an public/media/x.mp4`
- No clip yet? Leave `backgroundSrc` / `reactionSrc` empty — the animated court and
  cartoon reaction render instead — and tell the user they can send clips later.

## 5. Finish
- Check 3–4 stills (start, reaction moment, end) against the safe zones.
- Render with `npm run render -- <Id>` and send the MP4 to the user.
- Commit (not `out/`) and push so GitHub Actions renders it too.
