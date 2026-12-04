import { A11yToggle } from "../components/shell/a11y-toggle";
import { TowerIllustration } from "../illustrations/tower-meridian";

export function Briefing({ calm, onCalm, onBegin }: { calm: boolean; onCalm: () => void; onBegin: () => void }) {
  return (
    <main className="briefing" id="main">
      <section className="briefing__copy" aria-labelledby="briefing-title">
        <p className="eyebrow">A DISASTER READINESS EXERCISE <span> / </span> TOWER MERIDIAN</p>
        <h1 id="briefing-title">Nobody is coming to tell you what to do.</h1>
        <p className="briefing__intro">A familiar workday. A quiet room. A decision that belongs to you.</p>
        <div className="briefing__notes">
          <p>This interactive training simulation explores how people respond when an emergency is not immediately obvious.</p>
          <p>Content note: references to a building fire and evacuation. No graphic imagery.</p>
          <p className="briefing__simulation">This is a training simulation. No real emergency is occurring.</p>
        </div>
        <div className="briefing__actions">
          <button className="begin-button" type="button" onClick={onBegin}>Begin shift <span aria-hidden="true">↗</span></button>
          <A11yToggle label="Calm Mode" checked={calm} onChange={onCalm} description="Removes flashing and stops all motion" />
        </div>
        <p className="briefing__meta">TOWER MERIDIAN <span>·</span> THURSDAY, 16:47 <span>·</span> FLOOR 14</p>
      </section>
      <figure className="briefing__visual"><TowerIllustration /><figcaption>THE EVENING SHIFT <span>01 / 04</span></figcaption></figure>
    </main>
  );
}
