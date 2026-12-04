import { useEffect } from "react";
import { scenario } from "../../sim/scenario";
import { buildReport } from "../../sim/ledger";
import { useA11yStore } from "../../store/a11y-store";
import { useSimStore } from "../../store/sim-store";

const labels = new Map(scenario.flatMap((beat) => beat.choices.map((choice) => [choice.id, choice.label] as const)));
const verdicts = {
  WAITED_FOR_LEADER: "You waited 15 seconds for someone else to lead. No one did.",
  TRAPPED_BY_DELAY: "The route closed before you could leave.",
  ESCAPED_LATE: "You left, but delay narrowed the time available to everyone.",
  ESCAPED: "You left the building. Your decisions shaped who moved with you.",
  ESCAPED_AND_LED: "You left. Eleven people left because you did.",
};
const outcomeDetails = {
  WAITED_FOR_LEADER: "The first 15 seconds passed without an action. The simulation moved directly to this report.",
  TRAPPED_BY_DELAY: "You were assisted by responders and evacuated after the route became impassable.",
  ESCAPED_LATE: "You evacuated after a delay. Responders continued checking the floors for people who needed help.",
  ESCAPED: "You evacuated. Responders checked the building and assisted people who needed support.",
  ESCAPED_AND_LED: "You evacuated and helped others reach safety. Your report gave responders Arjun's location.",
};

function timestamp(at: number) {
  const seconds = 9 + Math.floor(at / 1000);
  return `16:${String(47 + Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function RouteIllustration({ outcome, choices }: { outcome: string; choices: string[] }) {
  const trapped = outcome === "TRAPPED_BY_DELAY";
  const lift = choices.includes("take-lift");
  const stairA = choices.includes("stair-a");
  const route = lift ? "M95 234 L146 234 L146 174 L211 174 L211 122" : stairA ? "M95 234 L146 234 L146 174 L116 174 L116 99 L290 99 L290 54" : trapped ? "M95 234 L146 234 L146 174 L211 174 L211 122" : "M95 234 L146 234 L146 174 L211 174 L211 122 L290 122 L290 54";
  const priya = choices.some((id) => id === "get-laptop" || id === "get-laptop-priya") ? "waited, then evacuated safely" : "evacuated safely";
  const arjun = choices.includes("help-arjun") ? "reached refuge, was assisted" : "assisted by firefighters after 22 min";
  return <svg className="report-route" viewBox="0 0 360 280" role="img" aria-labelledby="route-title route-desc">
    <title id="route-title">Tower Meridian evacuation route reconstruction</title><desc id="route-desc">A three floor building cross section shows your route. Priya {priya}. Arjun {arjun}.</desc>
    <path d="M47 30H313V249H47Z" fill="none" stroke="currentColor" opacity=".35" />
    {[103, 176].map((y) => <path key={y} d={`M47 ${y}H313`} stroke="currentColor" opacity=".25" />)}
    <text x="18" y="73">14</text><text x="18" y="146">13</text><text x="18" y="219">12</text>
    <path d="M85 247V42M85 247H273" stroke="currentColor" opacity=".38" />
    <path d={route} className="report-route__path" />
    <circle cx="170" cy="137" r="5" className="report-route__person" /><text x="179" y="141">Priya · {priya}</text>
    <circle cx="231" cy="211" r="5" className="report-route__person" /><text x="240" y="215">Arjun · {arjun}</text>
    <text x="96" y="267">{lift ? "LIFT LOBBY" : stairA ? "STAIRWELL A" : "STAIRWELL B"}</text><text x="217" y="45">ASSEMBLY POINT</text>
  </svg>;
}

export function IncidentReport({ onInspect }: { onInspect: () => void }) {
  const choices = useSimStore((state) => state.choices);
  const outcome = useSimStore((state) => state.outcome);
  const report = buildReport({ choices, outcome });
  const reset = useSimStore((state) => state.reset);
  const calmMode = useA11yStore((state) => state.calmMode);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [reset]);

  return <main className={`incident-report${calmMode ? " incident-report--calm" : ""}`}>
    <header className="incident-report__masthead">
      <p>INCIDENT REPORT · TOWER MERIDIAN · FLOOR 14 · CASE TS-0447 · TRAINING SIMULATION</p>
      <span>SIMULATION RECORD / 16:47 THURSDAY</span>
    </header>
    <section className="incident-report__opening">
      <div><p className="incident-report__kicker">RECONSTRUCTION · {report.outcome.replaceAll("_", " ")}</p><h1>{verdicts[report.outcome]}</h1><p className="incident-report__summary">{outcomeDetails[report.outcome]}</p></div>
      <figure><RouteIllustration outcome={report.outcome} choices={choices.map(({ choiceId }) => choiceId)} /><figcaption>YOUR ROUTE · FLOOR 14 TO THE ASSEMBLY POINT</figcaption></figure>
    </section>
    <section className="incident-report__stats" aria-label="Incident statistics">
      <div><span>TOTAL DELAY</span><strong>{report.totalDelaySec}<small> sec</small></strong></div>
      <div><span>PEOPLE AFFECTED</span><strong>{report.peopleAffected.length}</strong></div>
      <div><span>TIME TO FIRST ACTION</span><strong>{report.firstActionSec}<small> sec</small></strong></div>
    </section>
    <section className="incident-report__timeline">
      <div className="incident-report__section-head"><p className="incident-report__kicker">01 / DECISION RECORD</p><h2>What happened, in order.</h2><p>Every decision stayed neutral in the moment. Its consequences appear here.</p></div>
      {report.timeline.length ? <ol>{report.timeline.map((item, index) => <li key={`${item.choiceId}-${index}`} style={{ "--row-index": index } as React.CSSProperties}>
        <time>{timestamp(item.at)}</time><div><h3>{labels.get(item.choiceId) ?? "You chose to act"}</h3><p>{item.consequence.reportText}</p>
          {item.choiceId === "obey-authority" || item.choiceId === "stay-desk" ? <p className="incident-report__authority">Facilities Control's message was based on an outdated sensor reading. Calm and competent is not the same as correct.</p> : null}
          <p className="incident-report__affected"><b>WHO IT AFFECTED</b> {item.consequence.affects.length ? item.consequence.affects.join(", ") : "No one else was recorded for this decision."}</p>
          {item.consequence.research ? <p className="incident-report__research">RESEARCH NOTE · {item.consequence.research}</p> : null}
        </div>
      </li>)}</ol> : <p className="incident-report__empty">No decisions were recorded. The silence ended at 15 seconds.</p>}
    </section>
    <section className="incident-report__lessons"><p className="incident-report__kicker">02 / FIELD GUIDANCE</p><h2>What real responders want you to know.</h2><ul>{report.lessons.map((lesson) => <li key={lesson}>{lesson}</li>)}</ul></section>
    <footer className="incident-report__footer"><p>TRAINING SIMULATION · TOWER MERIDIAN · CASE TS-0447</p><div><button type="button" className="report-button report-button--quiet" onClick={onInspect}>Inspect the building</button><button type="button" className="report-button report-button--quiet" onClick={() => window.print()}>Print / Save PDF</button><button type="button" className="report-button" onClick={reset}>Replay <kbd>R</kbd></button></div></footer>
  </main>;
}
