import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import {
  TransitionSeries,
  springTiming,
  type TransitionPresentation,
} from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { z } from "zod";
import { brand } from "./brand";
import {
  KineticWords,
  LivingBackground,
  ProgressBar,
  SafeArea,
  SafeZoneGuide,
} from "./components";

export const tipsReelSchema = z.object({
  hook: z.string(),
  hookHighlight: z.array(z.string()),
  tips: z.array(z.object({ title: z.string(), body: z.string() })),
  cta: z.string(),
  showSafeZones: z.boolean(),
});
type Props = z.infer<typeof tipsReelSchema>;

// Scene lengths in frames at 30 fps.
const HOOK = 75;
const TIP = 105;
const CTA = 90;
const TRANSITION = 12;

export const calculateTipsMetadata: CalculateMetadataFunction<Props> = ({
  props,
}) => {
  const scenes = 2 + props.tips.length;
  return {
    durationInFrames:
      HOOK + props.tips.length * TIP + CTA - (scenes - 1) * TRANSITION,
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const HookScene: React.FC<{ text: string; highlight: string[] }> = ({
  text,
  highlight,
}) => (
  <SafeArea style={{ justifyContent: "center" }}>
    <KineticWords text={text} highlight={highlight} size={160} />
  </SafeArea>
);

const TipScene: React.FC<{ index: number; title: string; body: string }> = ({
  index,
  title,
  body,
}) => {
  const frame = useCurrentFrame();
  return (
    <SafeArea style={{ justifyContent: "center", gap: 40 }}>
      <div
        style={{
          width: 170,
          height: 170,
          borderRadius: 40,
          backgroundColor: brand.colors.accent,
          color: brand.colors.bg,
          fontFamily: brand.fonts.display,
          fontSize: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: interpolate(frame, [0, 16], [0, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 10 }),
            output: "perceptual-scale",
          }),
          rotate: interpolate(frame, [0, 16], ["-20deg", "0deg"], {
            ...clamp,
            easing: ease,
          }),
        }}
      >
        {index}
      </div>
      <KineticWords text={title} delay={8} size={120} />
      <div
        style={{
          fontFamily: brand.fonts.body,
          fontWeight: 500,
          fontSize: 52,
          lineHeight: 1.3,
          color: brand.colors.muted,
          opacity: interpolate(frame, [28, 40], [0, 1], clamp),
          translate: interpolate(frame, [28, 44], ["0px 30px", "0px 0px"], {
            ...clamp,
            easing: ease,
          }),
        }}
      >
        {body}
      </div>
    </SafeArea>
  );
};

const CtaScene: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <SafeArea style={{ justifyContent: "center", alignItems: "flex-start", gap: 50 }}>
      <KineticWords text={text} size={140} />
      <div
        style={{
          fontFamily: brand.fonts.body,
          fontWeight: 800,
          fontSize: 56,
          color: brand.colors.bg,
          backgroundColor: brand.colors.accent2,
          padding: "22px 44px",
          borderRadius: 999,
          opacity: interpolate(frame, [18, 26], [0, 1], clamp),
          scale: interpolate(frame, [18, 34], [0.6, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 9 }),
            output: "perceptual-scale",
          }),
        }}
      >
        {brand.handle}
      </div>
    </SafeArea>
  );
};

export const TipsReel: React.FC<Props> = ({
  hook,
  hookHighlight,
  tips,
  cta,
  showSafeZones,
}) => {
  const timing = springTiming({
    config: { damping: 200 },
    durationInFrames: TRANSITION,
  });
  return (
    <AbsoluteFill>
      <LivingBackground />
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={HOOK}>
          <HookScene text={hook} highlight={hookHighlight} />
        </TransitionSeries.Sequence>
        {tips.map((tip, i) => (
          <React.Fragment key={i}>
            <TransitionSeries.Transition
              presentation={
                (i % 2 === 0
                  ? slide({ direction: "from-right" })
                  : wipe({ direction: "from-bottom" })) as TransitionPresentation<Record<string, unknown>>
              }
              timing={timing}
            />
            <TransitionSeries.Sequence name={`Tip ${i + 1}`} durationInFrames={TIP}>
              <TipScene index={i + 1} title={tip.title} body={tip.body} />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={timing}
        />
        <TransitionSeries.Sequence name="CTA" durationInFrames={CTA}>
          <CtaScene text={cta} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <ProgressBar />
      {showSafeZones ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};
