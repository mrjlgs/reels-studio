import { Composition } from "remotion";
import { REEL } from "./brand";
import { TipsReel, calculateTipsMetadata, tipsReelSchema } from "./TipsReel";

// Every reel is a <Composition>. Duplicate TipsReel (or ask Claude for a new
// template) and register it here. Props are editable live in Remotion Studio.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TipsReel"
        component={TipsReel}
        schema={tipsReelSchema}
        calculateMetadata={calculateTipsMetadata}
        durationInFrames={300}
        fps={REEL.fps}
        width={REEL.width}
        height={REEL.height}
        defaultProps={{
          hook: "3 animation tricks that make reels pop",
          hookHighlight: ["pop", "3"],
          tips: [
            {
              title: "Ease everything",
              body: "Nothing in real life moves at constant speed. Springs and curves feel alive.",
            },
            {
              title: "Stagger the words",
              body: "Reveal text word by word so the eye follows the message.",
            },
            {
              title: "Never stand still",
              body: "A slow drifting background keeps every frame feeling fresh.",
            },
          ],
          cta: "Follow for more",
          showSafeZones: false,
        }}
      />
    </>
  );
};
