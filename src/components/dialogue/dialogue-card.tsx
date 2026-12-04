import { useEffect, useState } from "react";
import { beatFor } from "../../sim/scenario";
import { useSimStore } from "../../store/sim-store";
import { PortraitRaghavan } from "../../illustrations/portrait-raghavan";
import { PortraitPriya } from "../../illustrations/portrait-priya";
import { PortraitArjun } from "../../illustrations/portrait-arjun";
import { cancelVoice, speak, type VoiceProfile } from "../../lib/voice";
import { useA11yStore } from "../../store/a11y-store";

export function DialogueCard() {
  const phase = useSimStore((s) => s.phase);
  const index = useSimStore((s) => s.beatIndex);
  const calm = useA11yStore((s) => s.calmMode);
  const sound = useA11yStore((s) => s.soundOn);
  const beat = phase.startsWith("ACT") ? beatFor(phase as "ACT1" | "ACT2" | "ACT3" | "ACT4", index) : undefined;
  const [shown, setShown] = useState("");
  const [complete, setComplete] = useState(false);
  useEffect(() => { setShown(""); setComplete(false); }, [beat?.id]);
  useEffect(() => {
    if (!beat?.speaker) return;
    const profile: VoiceProfile = beat.speaker === "Authority" ? "raghavan" : beat.speaker === "Colleague" ? "priya" : "arjun";
    void speak(beat.line, profile, sound);
    return () => cancelVoice();
  }, [beat?.id, beat?.line, beat?.speaker, sound]);
  useEffect(() => {
    if (!beat) return;
    if (calm) { setShown(beat.line); setComplete(true); return; }
    let frame = 0;
    const started = performance.now();
    const type = (now: number) => {
      const cursor = Math.min(beat.line.length, Math.floor((now - started) * 0.038));
      setShown(beat.line.slice(0, cursor));
      if (cursor >= beat.line.length) setComplete(true);
      else frame = requestAnimationFrame(type);
    };
    frame = requestAnimationFrame(type);
    return () => cancelAnimationFrame(frame);
  }, [beat, calm]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Enter" && beat && !complete) { cancelVoice(); setShown(beat.line); setComplete(true); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [beat, complete]);
  if (!beat) return null;
  const authority = beat.speaker === "Authority";
  const Portrait = beat.speaker === "Authority" ? PortraitRaghavan : beat.speaker === "Colleague" ? PortraitPriya : PortraitArjun;
  return <section className={`dialogue-card${authority ? " dialogue-card--verified" : ""}`} aria-live="polite">
    <div className="dialogue-card__portrait"><Portrait /></div>
    <div className="dialogue-card__body"><p className="dialogue-card__speaker">{beat.speaker === "Authority" ? "MR. RAGHAVAN · FACILITIES CONTROL" : beat.speaker === "Colleague" ? "PRIYA · CLIENT SERVICES" : "TOWER MERIDIAN · FLOOR 14"}</p>
      {authority && <p className="dialogue-card__verified">◈ VERIFIED · FACILITIES</p>}
      <p className="dialogue-card__line">{shown}</p>{!complete && <span className="sr-only">Press Enter to complete the line.</span>}
    </div>
  </section>;
}
