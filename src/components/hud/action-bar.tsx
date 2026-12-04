import { useEffect, useRef, useState } from "react";
import { useSimStore } from "../../store/sim-store";

const choices = [
  { id: "pull-alarm", icon: "◉", label: "Pull the alarm" },
  { id: "message-team", icon: "▤", label: "Message the team" },
  { id: "keep-working", icon: "▣", label: "Keep working" },
  { id: "check-corridor", icon: "↗", label: "Check the corridor" },
];

export function ActionBar() {
  const recordChoice = useSimStore((state) => state.recordChoice);
  const simTime = useSimStore((state) => state.simTime);
  const [acknowledged, setAcknowledged] = useState<string | null>(null);
  const ackUntil = useRef(0);
  const choose = (index: number) => {
    const now = useSimStore.getState().simTime;
    if (now < ackUntil.current) return;
    const choice = choices[index];
    recordChoice(choice.id);
    setAcknowledged(choice.id);
    ackUntil.current = now + 700;
  };
  useEffect(() => {
    if (acknowledged && simTime >= ackUntil.current) setAcknowledged(null);
  }, [acknowledged, simTime]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (/^[1-4]$/.test(event.key)) choose(Number(event.key) - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <nav className="action-bar" aria-label="Choose what to do">
      {choices.map((choice, index) => (
        <button key={choice.id} className={`action-bar__choice${acknowledged === choice.id ? " action-bar__choice--ack" : ""}`} type="button" onClick={() => choose(index)}>
          <span className="action-bar__key">{index + 1}</span><span className="action-bar__icon" aria-hidden="true">{choice.icon}</span>
          <span>{acknowledged === choice.id ? "Noted." : choice.label}</span>
        </button>
      ))}
    </nav>
  );
}
