import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  CanvasImage,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Video } from "@remotion/media";
import { z } from "zod";
import { brand, REEL } from "../brand";
import { SafeZoneGuide } from "../components";
import { AnimatedCourt } from "./AnimatedCourt";
import { ReactionFace } from "./ReactionFace";

/**
 * "Caption on top + 'Me:' + reaction" meme format.
 * Media paths are relative to public/ (e.g. "media/court.mp4") or full URLs.
 * Leave a src empty to use the built-in animated version.
 */
export const memeReelSchema = z.object({
  caption: z.string(),
  label: z.string(),
  backgroundSrc: z.string(),
  reactionSrc: z.string(),
  reactionStartSeconds: z.number().min(0),
  // Optional second beat (e.g. "My partner:"): cuts away from the main reaction and back.
  // Set cutawayDurationSeconds to 0 to turn it off.
  cutawayLabel: z.string(),
  cutawaySrc: z.string(),
  cutawayStartSeconds: z.number().min(0),
  cutawayDurationSeconds: z.number().min(0),
  durationInSeconds: z.number().min(3).max(60),
  showSafeZones: z.boolean(),
});
type Props = z.infer<typeof memeReelSchema>;

export const calculateMemeMetadata: CalculateMetadataFunction<Props> = ({ props }) => ({
  durationInFrames: Math.round(props.durationInSeconds * REEL.fps),
});

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const resolve = (src: string) => (/^https?:\/\//.test(src) ? src : staticFile(src));
const isVideo = (src: string) => /\.(mp4|mov|webm|m4v)$/i.test(src);

const Media: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => {
  const s: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", ...style };
  return isVideo(src) ? (
    <Video src={resolve(src)} loop muted style={s} />
  ) : (
    <CanvasImage src={resolve(src)} style={s} />
  );
};

const MemeCaption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: REEL.safe.top,
        left: REEL.safe.left,
        right: REEL.safe.right,
        textAlign: "center",
        textWrap: "balance",
        fontFamily: brand.fonts.body,
        fontWeight: 800,
        fontSize: 68,
        lineHeight: 1.12,
        wordSpacing: 6,
        color: brand.meme.text,
        WebkitTextStroke: `12px ${brand.meme.stroke}`,
        paintOrder: "stroke fill",
        opacity: interpolate(frame, [0, 5], [0, 1], clamp),
        scale: interpolate(frame, [0, 10], [0.9, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 12 }),
          output: "perceptual-scale",
        }),
      }}
    >
      {text}
    </div>
  );
};

type Box = { left: number; top: number; width: number; height: number };
const MAIN_BOX: Box = { left: 300, top: 830, width: 610, height: 640 };
// Cutaway sits further left with its label underneath, like a second "panel".
const CUTAWAY_BOX: Box = { left: REEL.safe.left + 90, top: 740, width: 610, height: 600 };

const MemeLabel: React.FC<{ text: string; left: number; top: number }> = ({ text, left, top }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        fontFamily: brand.fonts.body,
        fontWeight: 800,
        fontSize: 96,
        color: brand.meme.text,
        WebkitTextStroke: `14px ${brand.meme.stroke}`,
        paintOrder: "stroke fill",
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
        translate: interpolate(frame, [0, 12], ["-60px 0px", "0px 0px"], { ...clamp, easing: ease }),
      }}
    >
      {text}
    </div>
  );
};

const ReactionSlot: React.FC<{ src: string; box: Box; children: React.ReactNode }> = ({
  src,
  box,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        ...box,
        overflow: "hidden",
        backgroundColor: src ? undefined : brand.colors.surface,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
        scale: interpolate(frame, [0, 14], [0.7, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 11 }),
          output: "perceptual-scale",
        }),
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
      }}
    >
      {src ? <Media src={src} /> : children}
    </div>
  );
};

export const MemeReel: React.FC<Props> = ({
  caption,
  label,
  backgroundSrc,
  reactionSrc,
  reactionStartSeconds,
  cutawayLabel,
  cutawaySrc,
  cutawayStartSeconds,
  cutawayDurationSeconds,
  showSafeZones,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reactionFrom = Math.round(reactionStartSeconds * fps);
  const cutFrom = Math.round(cutawayStartSeconds * fps);
  const cutFrames = Math.round(cutawayDurationSeconds * fps);
  const hasCutaway = cutFrames > 0;
  const cutEnd = cutFrom + cutFrames;
  // Main reaction keeps playing underneath (so its timeline is continuous) and is hidden during the cutaway.
  const mainHidden = hasCutaway && frame >= cutFrom && frame < cutEnd;
  // Little pop when we cut back to the main reaction.
  const backPop = hasCutaway
    ? interpolate(frame, [cutEnd, cutEnd + 12], [0.9, 1], {
        ...clamp,
        easing: Easing.spring({ damping: 11 }),
        output: "perceptual-scale",
      })
    : 1;
  // Built-in face: land the grateful smile just after we're back from the cutaway.
  const smileAt = hasCutaway ? cutEnd - reactionFrom + 8 : 88;
  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      {backgroundSrc ? <Media src={backgroundSrc} /> : <AnimatedCourt />}
      <MemeCaption text={caption} />
      <Sequence name="Reaction" from={reactionFrom} layout="none">
        <AbsoluteFill style={{ opacity: mainHidden ? 0 : 1, scale: backPop }}>
          <MemeLabel text={label} left={REEL.safe.left + 40} top={1000} />
          <ReactionSlot src={reactionSrc} box={MAIN_BOX}>
            <ReactionFace smileAt={smileAt} />
          </ReactionSlot>
        </AbsoluteFill>
      </Sequence>
      {hasCutaway ? (
        <Sequence name="Cutaway" from={cutFrom} durationInFrames={cutFrames} layout="none">
          <ReactionSlot src={cutawaySrc} box={CUTAWAY_BOX}>
            <ReactionFace variant="partner" />
          </ReactionSlot>
          <MemeLabel
            text={cutawayLabel}
            left={CUTAWAY_BOX.left}
            top={CUTAWAY_BOX.top + CUTAWAY_BOX.height + 6}
          />
        </Sequence>
      ) : null}
      {showSafeZones ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
