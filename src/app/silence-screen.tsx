import { OfficeScene } from "../components/scene/office-scene";
import { useSimStore } from "../store/sim-store";
import { DangerMeter } from "../components/hud/danger-meter";
import { Countdown } from "../components/hud/countdown";
import { ActionBar } from "../components/hud/action-bar";
import { DialogueCard } from "../components/dialogue/dialogue-card";
import { PASpeaker } from "../components/dialogue/pa-speaker";
import { beatFor } from "../sim/scenario";
import { useA11yStore } from "../store/a11y-store";

export function SilenceScreen({ calm = false }: { calm?: boolean }) {
  const recordChoice = useSimStore((state) => state.recordChoice);
  const phase = useSimStore((state) => state.phase);
  const simTime = useSimStore((state) => state.simTime);
  const beatIndex = useSimStore((state) => state.beatIndex);
  const calmMode = useA11yStore((state) => state.calmMode);
  const beat = phase.startsWith("ACT") ? beatFor(phase as "ACT1" | "ACT2" | "ACT3" | "ACT4", beatIndex) : undefined;
  return (
    <main className="silence-screen" id="main" aria-label="The evening shift">
      <OfficeScene calm={calm} />
      <p className="silence-screen__caption">TOWER MERIDIAN <span>·</span> FLOOR 14</p>
      {/* INTENTIONAL: silence is the test (PS §1). */}
      {phase === "SILENCE" && <button className="silence-screen__look" type="button" onClick={() => recordChoice("acted-on-your-own")} aria-label="Look around">⋯ look around</button>}
      {phase.startsWith("ACT") && <div className="sim-hud" aria-label="Simulation controls">
        <DialogueCard />
        {beat?.speaker === "Authority" && <PASpeaker calm={calmMode} />}
        <DangerMeter simTimeMs={simTime} />
        <Countdown simTimeMs={simTime} />
        <ActionBar />
      </div>}
    </main>
  );
}
