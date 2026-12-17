import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { brand } from "../brand";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * Original cartoon reaction used until you drop in your own clip:
 * awkward side-eye → looks at camera → eyebrows up → grateful wobbly smile.
 * Frame 0 = when the reaction appears. `smileAt` = frame the grateful smile lands
 * (the awkward side-eye stretches to fill the time before it).
 * variant="partner": a different, carefree face that nods along happily.
 */
export const ReactionFace: React.FC<{ smileAt?: number; variant?: "me" | "partner" }> = ({
  smileAt = 88,
  variant = "me",
}) => {
  const f = useCurrentFrame();
  if (variant === "partner") return <PartnerFace />;
  const s = Math.max(smileAt, 40);
  const look = interpolate(f, [8, 16, s - 18, s - 8], [0, -22, -22, 0], { ...clamp, easing: ease });
  const brow = interpolate(f, [s - 8, s + 2], [0, -26], { ...clamp, easing: ease });
  const smile = interpolate(f, [s, s + 16], [0, 1], { ...clamp, easing: ease });
  const wobble = Math.sin(f / 2.2) * 2 * smile;
  const blink = f % 75 > 71 ? 0.1 : 1;
  // sweat drop keeps rolling down until the smile
  const sweatT = f < s - 10 ? (f - 18) % 54 : -1;
  const sweatY = interpolate(sweatT, [2, 50], [0, 46], { ...clamp, easing: Easing.in(Easing.quad) });
  const sweatO = interpolate(sweatT, [0, 6, 44, 54], [0, 1, 1, 0], clamp);
  const tilt = interpolate(f, [s - 8, s + 12], [0, -6], { ...clamp, easing: ease });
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

/** Carefree partner: eyes closed in a happy squint, big grin, nodding and swaying. */
const PartnerFace: React.FC = () => {
  const f = useCurrentFrame();
  const nod = Math.sin(f / 4) * 10;
  const sway = Math.sin(f / 9) * 4;
  const grin = interpolate(f, [0, 10], [0.4, 1], { ...clamp, easing: ease });
  const blush = interpolate(f, [4, 14], [0, 0.5], clamp);
  return (
    <svg width="100%" height="100%" viewBox="0 0 520 520">
      <g transform={`translate(0 ${nod}) rotate(${sway} 260 300)`}>
        <circle cx="260" cy="290" r="200" fill={brand.colors.accent} />
        <ellipse cx="150" cy="345" rx="36" ry="20" fill={brand.colors.text} opacity={blush * 0.5} />
        <ellipse cx="370" cy="345" rx="36" ry="20" fill={brand.colors.text} opacity={blush * 0.5} />
        {/* happy squint eyes */}
        {[185, 335].map((x) => (
          <path
            key={x}
            d={`M${x - 38} 268 Q${x} 222 ${x + 38} 268`}
            stroke={brand.colors.bg}
            strokeWidth="16"
            strokeLinecap="round"
            fill="none"
          />
        ))}
        {/* raised brows */}
        <path d="M140 196 Q185 168 228 186" stroke={brand.colors.bg} strokeWidth="14" strokeLinecap="round" fill="none" />
        <path d="M292 186 Q335 168 380 196" stroke={brand.colors.bg} strokeWidth="14" strokeLinecap="round" fill="none" />
        {/* open grin */}
        <path
          d={`M175 335 Q260 ${335 + 130 * grin} 345 335 Z`}
          fill={brand.colors.bg}
          stroke={brand.colors.bg}
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path d={`M200 ${338 + 4 * grin} Q260 ${352 + 10 * grin} 320 ${338 + 4 * grin}`} stroke={brand.colors.text} strokeWidth="14" fill="none" />
      </g>
    </svg>
  );
};
