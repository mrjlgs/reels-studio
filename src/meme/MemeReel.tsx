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
        top: REEL.safe.top - 40,
        left: 50,
        right: 50,
        textAlign: "center",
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

const MemeLabel: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: REEL.safe.left + 40,
        top: 1000,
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

const ReactionSlot: React.FC<{ src: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 300,
        top: 830,
        width: 610,
        height: 640,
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
      {src ? <Media src={src} /> : <ReactionFace />}
    </div>
  );
};

export const MemeReel: React.FC<Props> = ({
  caption,
  label,
  backgroundSrc,
  reactionSrc,
  reactionStartSeconds,
  showSafeZones,
}) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg }}>
      {backgroundSrc ? <Media src={backgroundSrc} /> : <AnimatedCourt />}
      <MemeCaption text={caption} />
      <Sequence name="Reaction" from={Math.round(reactionStartSeconds * fps)} layout="none">
        <MemeLabel text={label} />
        <ReactionSlot src={reactionSrc} />
      </Sequence>
      {showSafeZones ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
