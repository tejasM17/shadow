import { A11yToggle } from "../components/shell/a11y-toggle";
import type { PointerEvent } from "react";
import { TowerIllustration } from "../illustrations/tower-meridian";

export function Briefing({ calm, onCalm, onBegin, onExplore }: { calm: boolean; onCalm: () => void; onBegin: () => void; onExplore: () => void }) {
  const followLight = (event: PointerEvent<HTMLElement>) => {
    if (calm || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
  };
  const magnet = (event: PointerEvent<HTMLButtonElement>) => {
    if (calm || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.08;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
    event.currentTarget.style.setProperty("--magnet-x", `${x}px`);
    event.currentTarget.style.setProperty("--magnet-y", `${y}px`);
  };
  const releaseMagnet = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.style.setProperty("--magnet-x", "0px");
    event.currentTarget.style.setProperty("--magnet-y", "0px");
  };
  return (
    <main className="briefing" id="main" onPointerMove={followLight}>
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
          <div className="briefing__buttons"><button className={`begin-button${calm ? " begin-button--calm" : ""}`} type="button" onClick={onBegin} onPointerMove={magnet} onPointerLeave={releaseMagnet}>Begin shift <span aria-hidden="true">↗</span></button><button className="viewer-launch" type="button" onClick={onExplore}>Explore the building</button></div>
          <A11yToggle label="Calm Mode" checked={calm} onChange={onCalm} description="Removes flashing and stops all motion" />
        </div>
        <p className="briefing__meta">TOWER MERIDIAN <span>·</span> THURSDAY, 16:47 <span>·</span> FLOOR 14</p>
      </section>
      <figure className="briefing__visual"><TowerIllustration /><figcaption>THE EVENING SHIFT <span>01 / 04</span></figcaption></figure>
    </main>
  );
}
