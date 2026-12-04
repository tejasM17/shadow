import { useEffect, useLayoutEffect } from "react";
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

export default function App() {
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
    syncScenarioAudio(phase, simTimeMs, beat?.id ?? "", choices);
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
              <Briefing calm={calm} onCalm={toggleCalm} onBegin={() => { void unlockAudio().then(begin); }} />
            </motion.div>
          ) : phase === "REPORT" ? <motion.div key="report" className="phase-screen" {...transition}><IncidentReport /></motion.div> :
            <motion.div key="sim" className="phase-screen" {...transition}><SilenceScreen calm={calm} /></motion.div>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
