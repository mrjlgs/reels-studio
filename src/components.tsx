import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand, REEL } from "./brand";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Content area that stays clear of Instagram's overlays. */
export const SafeArea: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <AbsoluteFill
    style={{
      paddingTop: REEL.safe.top,
      paddingBottom: REEL.safe.bottom,
      paddingLeft: REEL.safe.left,
      paddingRight: REEL.safe.right,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Words pop in one after another — the classic reel caption look. */
export const KineticWords: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  size?: number;
  highlight?: string[];
}> = ({ text, delay = 0, stagger = 3, size = 150, highlight = [] }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0 0.28em",
        fontFamily: brand.fonts.display,
        fontSize: size,
        lineHeight: 1.02,
        textTransform: "uppercase",
        color: brand.colors.text,
      }}
    >
      {words.map((w, i) => {
        const start = delay + i * stagger;
        const isHi = highlight.includes(w.replace(/[^\w']/g, "").toLowerCase());
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: isHi ? brand.colors.accent : undefined,
              opacity: interpolate(frame, [start, start + 4], [0, 1], clamp),
              translate: interpolate(
                frame,
                [start, start + 12],
                ["0px 60px", "0px 0px"],
                { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) },
              ),
              scale: interpolate(frame, [start, start + 12], [0.85, 1], {
                ...clamp,
                easing: Easing.spring({ damping: 12 }),
                output: "perceptual-scale",
              }),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Slow-drifting gradient blobs so the background never sits still. */
export const LivingBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.accent}55, transparent 65%)`,
          left: -300 + Math.sin(t * 0.6) * 120,
          top: 100 + Math.cos(t * 0.5) * 160,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brand.colors.accent2}33, transparent 65%)`,
          right: -350 + Math.cos(t * 0.7) * 140,
          bottom: 150 + Math.sin(t * 0.4) * 180,
        }}
      />
      {/* fine grain keeps gradients from banding after Instagram's compression */}
      <div
        style={{
          position: "absolute",
          left: -160,
          top: -160,
          width: 1080 + 320,
          height: 1920 + 320,
          opacity: 0.08,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          translate: `${(frame * 37) % 160}px ${(frame * 53) % 160}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Thin progress bar along the top — boosts watch-through. */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: REEL.safe.top - 60,
        left: REEL.safe.left,
        right: REEL.safe.right,
        height: 8,
        borderRadius: 8,
        backgroundColor: "#ffffff22",
      }}
    >
      <div
        style={{
          height: "100%",
          borderRadius: 8,
          backgroundColor: brand.colors.accent,
          width: `${(frame / (durationInFrames - 1)) * 100}%`,
        }}
      />
    </div>
  );
};

/** Preview-only overlay showing where Instagram's UI sits. */
export const SafeZoneGuide: React.FC = () => {
  const zone: React.CSSProperties = {
    position: "absolute",
    backgroundColor: "rgba(255,0,80,0.25)",
    border: "2px dashed rgba(255,0,80,0.8)",
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...zone, top: 0, left: 0, right: 0, height: REEL.safe.top }} />
      <div style={{ ...zone, bottom: 0, left: 0, right: 0, height: REEL.safe.bottom }} />
      <div
        style={{
          ...zone,
          top: REEL.safe.top,
          bottom: REEL.safe.bottom,
          right: 0,
          width: REEL.safe.right,
        }}
      />
    </AbsoluteFill>
  );
};
