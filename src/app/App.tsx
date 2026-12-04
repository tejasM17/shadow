import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Briefing } from "./briefing";
import { SilenceScreen } from "./silence-screen";
import { TrainingBanner } from "../components/shell/training-banner";
import { TopBar } from "../components/shell/top-bar";
import { useA11yStore } from "../store/a11y-store";
import { useSimStore } from "../store/sim-store";
import { start, pause } from "../sim/clock";
import { IncidentReport } from "../components/report/incident-report";
import { resetAudio, setSoundEnabled, syncScenarioAudio, unlockAudio } from "../lib/audio";
import { beatFor } from "../sim/scenario";
import { CadViewerScreen } from "./viewer/page";
import { playAuthorityChime } from "../lib/audio";
import { availableVoices, speak } from "../lib/voice";
import { BuildingExplorerScreen } from "./building/page";

export default function App() {
  const [voiceNames, setVoiceNames] = useState<string[]>([]);
  const [showAudioTest] = useState(() => import.meta.env.DEV && new URLSearchParams(window.location.search).has("audiotest"));
  const [viewerSource, setViewerSource] = useState<"briefing" | "report" | null>(null);
  const [viewerFloor, setViewerFloor] = useState(14);
  const [showBuilding, setShowBuilding] = useState(false);
  const calm = useA11yStore((state) => state.calmMode);
  const sound = useA11yStore((state) => state.soundOn);
  const toggleCalm = useA11yStore((state) => state.toggleCalm);
  const toggleSound = useA11yStore((state) => state.toggleSound);
  const phase = useSimStore((state) => state.phase);
  const simTimeMs = useSimStore((state) => state.simTime);
  const begin = useSimStore((state) => state.begin);
  const beatIndex = useSimStore((state) => state.beatIndex);
  const choices = useSimStore((state) => state.choices);
  const beat = phase.startsWith("ACT") ? beatFor(phase as "ACT1" | "ACT2" | "ACT3" | "ACT4", beatIndex) : undefined;
  useEffect(() => {
    if (phase === "SILENCE" || phase.startsWith("ACT")) start();
    else pause();
    return () => pause();
  }, [phase]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === " " || event.key === "Enter" || /^[1-4]$/.test(event.key)) {
        if (phase === "SILENCE") useSimStore.getState().recordChoice("acted-on-your-own");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  useLayoutEffect(() => {
    document.documentElement.dataset.calm = String(calm);
  }, [calm]);

  useEffect(() => { setSoundEnabled(sound); }, [sound]);
  useEffect(() => {
    syncScenarioAudio(phase, simTimeMs, beat?.id ?? "", choices, calm);
    if (phase === "BRIEFING") resetAudio();
  }, [phase, simTimeMs, beat?.id, choices]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === "c") toggleCalm();
      if (event.key.toLowerCase() === "m") toggleSound();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCalm, toggleSound]);

  const transition = {
    initial: calm ? false : { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: calm ? undefined : { opacity: 0, filter: "blur(8px)" },
    transition: { duration: calm ? 0 : 0.6 },
  };

  return (
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      <div className="app-shell">
        <a className="skip-link" href="#main">Skip to main content</a>
        <TrainingBanner />
        <TopBar calm={calm} sound={sound} simTimeMs={simTimeMs} onCalm={toggleCalm} onSound={toggleSound} />
        <AnimatePresence mode="wait">
          {phase === "BRIEFING" ? (
            <motion.div key="briefing" className="phase-screen" {...transition}>
              <Briefing calm={calm} onCalm={toggleCalm} onBegin={() => { void unlockAudio(); begin(); }} onExplore={() => setShowBuilding(true)} />
            </motion.div>
          ) : phase === "REPORT" ? <motion.div key="report" className="phase-screen" {...transition}><IncidentReport onInspect={() => setShowBuilding(true)} /></motion.div> :
            <motion.div key="sim" className="phase-screen" {...transition}><SilenceScreen calm={calm} /></motion.div>}
        </AnimatePresence>
        {viewerSource && phase !== "SILENCE" && !phase.startsWith("ACT") && <Suspense fallback={<div className="cad-loading">Loading floor model…</div>}><CadViewerScreen source={viewerSource} floor={viewerFloor} onClose={() => setViewerSource(null)} /></Suspense>}
        {showBuilding && (phase === "BRIEFING" || phase === "REPORT") && <Suspense fallback={<div className="cad-loading">Loading building model…</div>}><BuildingExplorerScreen source={phase === "REPORT" ? "report" : "briefing"} onClose={() => setShowBuilding(false)} onEnterFloor={(floor) => { setViewerFloor(floor); setShowBuilding(false); setViewerSource(phase === "REPORT" ? "report" : "briefing"); }} /></Suspense>}
        {showAudioTest && <aside style={{ position: "fixed", zIndex: 100, right: 12, bottom: 12, maxWidth: 360, padding: 16, color: "var(--paper)", background: "var(--dusk)", border: "1px solid var(--line)", borderRadius: 12 }}>
          <strong>Audio test</strong><div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <button type="button" onClick={() => { void unlockAudio(); }}>Unlock</button>
            <button type="button" onClick={playAuthorityChime}>Chime</button>
            <button type="button" onClick={() => { void speak("Good evening. This is Facilities Control.", "raghavan", sound); }}>Raghavan line</button>
            <button type="button" onClick={() => { void speak("Wait, grab the laptop. The client files aren't backed up!", "priya", sound); }}>Priya line</button>
            <button type="button" onClick={() => { void availableVoices().then((voices) => setVoiceNames(voices.map((voice) => `${voice.name} (${voice.lang})`))); }}>List voices</button>
          </div><small style={{ display: "block", marginTop: 8 }}>{voiceNames.join(", ") || "Voices not loaded"}</small>
        </aside>}
      </div>
    </MotionConfig>
  );
}
