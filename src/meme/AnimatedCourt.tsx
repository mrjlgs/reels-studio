import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand } from "../brand";

const c = brand.court;

/**
 * Original illustrated padel court with a slow camera push-in and drifting
 * fence shadows. Used when no background clip is supplied.
 */
export const AnimatedCourt: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const shadowShift = (frame * 0.6) % 120;

  return (
    <AbsoluteFill style={{ backgroundColor: c.skyBottom, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          scale: interpolate(frame, [0, durationInFrames], [1.02, 1.12], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.33, 0, 0.67, 1),
          }),
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.skyTop} />
              <stop offset="1" stopColor={c.skyBottom} />
            </linearGradient>
            <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.floorFar} />
              <stop offset="1" stopColor={c.floor} />
            </linearGradient>
            <pattern id="mesh" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M0 0 L22 22 M22 0 L0 22" stroke={c.mesh} strokeWidth="2" opacity="0.55" />
            </pattern>
            <pattern id="netMesh" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="none" stroke={c.mesh} strokeWidth="2.2" />
            </pattern>
            <pattern
              id="shadow"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
              patternTransform={`rotate(32) translate(${shadowShift} 0)`}
            >
              <rect width="120" height="120" fill="none" />
              <rect width="14" height="120" fill={c.shadow} />
              <rect width="120" height="10" fill={c.shadow} />
            </pattern>
          </defs>

          {/* sky */}
          <rect width="1080" height="1100" fill="url(#sky)" />
          {/* distant trees / buildings */}
          <path
            d="M0 930 Q80 860 160 910 Q240 840 330 900 L330 1000 L0 1000 Z"
            fill={c.post}
            opacity="0.35"
          />
          <rect x="820" y="840" width="260" height="160" fill={c.glass} opacity="0.7" />
          <rect x="860" y="800" width="140" height="60" fill={c.glass} opacity="0.6" />

          {/* back fence */}
          <rect x="240" y="470" width="840" height="560" fill="url(#mesh)" />
          <rect x="240" y="470" width="840" height="10" fill={c.mesh} />
          <rect x="240" y="640" width="840" height="8" fill={c.mesh} />
          {[240, 520, 800, 1070].map((x) => (
            <rect key={x} x={x} y="470" width="10" height="560" fill={c.mesh} />
          ))}

          {/* floor */}
          <polygon points="240,1000 1080,1000 1080,1920 0,1920 0,1300" fill="url(#floor)" />
          <polygon
            points="240,1000 1080,1000 1080,1920 0,1920 0,1300"
            fill="url(#shadow)"
            opacity="0.28"
          />
          {/* court lines */}
          <g stroke={c.lines} strokeWidth="8" opacity="0.9" fill="none">
            <line x1="200" y1="1060" x2="1080" y2="1060" />
            <line x1="60" y1="1560" x2="1080" y2="1560" />
            <line x1="680" y1="1060" x2="640" y2="1560" />
          </g>

          {/* net */}
          <polygon points="150,1170 1080,1120 1080,1300 150,1290" fill="url(#netMesh)" />
          <polygon points="150,1166 1080,1114 1080,1126 150,1178" fill={c.lines} />
          <rect x="140" y="1150" width="22" height="160" fill={c.post} />

          {/* left side wall (glass + fence), in perspective */}
          <polygon points="0,180 240,470 240,1030 0,1380" fill={c.glass} opacity="0.35" />
          <polygon points="0,180 240,470 240,1030 0,1380" fill="url(#mesh)" />
          <polygon points="0,180 240,470 240,480 0,200" fill={c.mesh} />
          <rect x="150" y="360" width="34" height="720" fill={c.post} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
