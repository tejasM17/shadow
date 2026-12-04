import { OfficeScene } from "../components/scene/office-scene";

export function SilenceScreen({ calm = false }: { calm?: boolean }) {
  return (
    <main className="silence-screen" id="main" aria-label="The evening shift">
      <OfficeScene calm={calm} />
      <p className="silence-screen__caption">TOWER MERIDIAN <span>·</span> FLOOR 14</p>
    </main>
  );
}
