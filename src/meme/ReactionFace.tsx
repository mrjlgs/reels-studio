import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { brand } from "../brand";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * Original cartoon reaction used until you drop in your own clip:
 * awkward side-eye → looks at camera → eyebrows up → grateful wobbly smile.
 * Frame 0 = when the reaction appears.
 */
export const ReactionFace: React.FC = () => {
  const f = useCurrentFrame();
  const look = interpolate(f, [8, 16, 70, 80], [0, -22, -22, 0], { ...clamp, easing: ease });
  const brow = interpolate(f, [80, 90], [0, -26], { ...clamp, easing: ease });
  const smile = interpolate(f, [88, 104], [0, 1], { ...clamp, easing: ease });
  const wobble = Math.sin(f / 2.2) * 2 * smile;
  const blink = f % 75 > 71 ? 0.1 : 1;
  const sweatY = interpolate(f, [20, 70], [0, 46], { ...clamp, easing: Easing.in(Easing.quad) });
  const sweatO = interpolate(f, [18, 24, 62, 72], [0, 1, 1, 0], clamp);
  const tilt = interpolate(f, [80, 100], [0, -6], { ...clamp, easing: ease });
  const mouthY = 360 + 34 * smile;

  return (
    <svg width="100%" height="100%" viewBox="0 0 520 520">
      <g transform={`rotate(${tilt} 260 300)`}>
        <circle cx="260" cy="290" r="200" fill={brand.colors.accent2} />
        {/* cheeks */}
        <ellipse cx="150" cy="350" rx="34" ry="18" fill={brand.colors.accent} opacity={0.45 * smile} />
        <ellipse cx="370" cy="350" rx="34" ry="18" fill={brand.colors.accent} opacity={0.45 * smile} />
        {/* eyes */}
        {[185, 335].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="255" rx="42" ry={46 * blink} fill={brand.colors.text} />
            <circle cx={x + look} cy="262" r={20 * blink} fill={brand.colors.bg} />
            <circle cx={x + look + 7} cy="254" r={6 * blink} fill={brand.colors.text} />
          </g>
        ))}
        {/* brows */}
        <path d={`M140 ${190 + brow} Q185 ${172 + brow} 225 ${188 + brow}`} stroke={brand.colors.bg} strokeWidth="14" strokeLinecap="round" fill="none" />
        <path d={`M295 ${188 + brow} Q335 ${172 + brow} 380 ${190 + brow}`} stroke={brand.colors.bg} strokeWidth="14" strokeLinecap="round" fill="none" />
        {/* mouth: flat line → wobbly grateful smile */}
        <path
          d={`M200 360 Q230 ${360 + wobble} 260 ${mouthY - 12 * smile} Q290 ${360 - wobble} 320 360`}
          stroke={brand.colors.bg}
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        {/* sweat drop */}
        <path
          d={`M420 ${170 + sweatY} q14 26 0 40 q-14 -14 0 -40 z`}
          fill={brand.colors.text}
          opacity={sweatO}
        />
      </g>
    </svg>
  );
};
