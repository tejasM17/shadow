import { A11yToggle } from "./a11y-toggle";

export function TopBar({ calm, sound, simTimeMs, onCalm, onSound }: {
  calm: boolean;
  sound: boolean;
  simTimeMs: number;
  onCalm: () => void;
  onSound: () => void;
}) {
  const seconds = Math.floor(simTimeMs / 1000);
  const clock = `16:47:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <header className="top-bar">
      <a className="top-bar__brand" href="#main" aria-label="SHADOW, back to main">SHADOW</a>
      <time className="top-bar__clock tabular-nums" aria-label="Scenario time">{clock}</time>
      <div className="top-bar__controls">
        <A11yToggle label="Calm Mode" checked={calm} onChange={onCalm} description="Removes flashing and stops all motion" />
        <A11yToggle label="Sound" checked={sound} onChange={onSound} />
      </div>
    </header>
  );
}
