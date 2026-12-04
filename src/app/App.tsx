import { useEffect, useLayoutEffect } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Briefing } from "./briefing";
import { SilenceScreen } from "./silence-screen";
import { TrainingBanner } from "../components/shell/training-banner";
import { TopBar } from "../components/shell/top-bar";
import { useA11yStore } from "../store/a11y-store";
import { useSimStore } from "../store/sim-store";
import { start, pause } from "../sim/clock";

export default function App() {
  const calm = useA11yStore((state) => state.calmMode);
  const sound = useA11yStore((state) => state.soundOn);
  const toggleCalm = useA11yStore((state) => state.toggleCalm);
  const toggleSound = useA11yStore((state) => state.toggleSound);
  const phase = useSimStore((state) => state.phase);
  const simTimeMs = useSimStore((state) => state.simTime);
  const begin = useSimStore((state) => state.begin);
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
        <TrainingBanner />
        <TopBar calm={calm} sound={sound} simTimeMs={simTimeMs} onCalm={toggleCalm} onSound={toggleSound} />
        <AnimatePresence mode="wait">
          {phase === "BRIEFING" ? (
            <motion.div key="briefing" className="phase-screen" {...transition}>
              <Briefing calm={calm} onCalm={toggleCalm} onBegin={begin} />
            </motion.div>
          ) : phase === "REPORT" ? <motion.main key="report" className="phase-screen" {...transition}><section className="briefing__copy"><p className="eyebrow">INCIDENT REPORT</p><h1>{useSimStore.getState().outcome === "WAITED_FOR_LEADER" ? "You waited for someone else to lead." : "The evacuation window closed."}</h1></section></motion.main> :
            <motion.div key="sim" className="phase-screen" {...transition}><SilenceScreen calm={calm} /></motion.div>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
