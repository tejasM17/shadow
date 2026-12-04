import { useEffect, useState } from "react";

export function Countdown({ simTimeMs }: { simTimeMs: number }) {
  const remaining = Math.max(0, 180 - Math.floor(simTimeMs / 1000));
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if ([120, 60, 30].includes(remaining)) setAnnouncement(`${remaining} seconds remaining`);
  }, [remaining]);
  return (
    <section className="countdown" aria-label="Evacuation window">
      <div className={`countdown__digits${remaining <= 30 ? " countdown__digits--urgent" : ""}`} role="timer" aria-live="off">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</div>
      <p>until stairwells are impassable (est.)</p>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </section>
  );
}
