import { OfficeScene } from "../components/scene/office-scene";
import { useSimStore } from "../store/sim-store";

export function SilenceScreen({ calm = false }: { calm?: boolean }) {
  const recordChoice = useSimStore((state) => state.recordChoice);
  return (
    <main className="silence-screen" id="main" aria-label="The evening shift">
      <OfficeScene calm={calm} />
      <p className="silence-screen__caption">TOWER MERIDIAN <span>·</span> FLOOR 14</p>
      {/* INTENTIONAL: silence is the test (PS §1). */}
      <button className="silence-screen__look" type="button" onClick={() => recordChoice("acted-on-your-own")} aria-label="Look around">⋯ look around</button>
    </main>
  );
}
