import { useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Briefing } from "./briefing";
import { SilenceScreen } from "./silence-screen";
import { TrainingBanner } from "../components/shell/training-banner";
import { TopBar } from "../components/shell/top-bar";
import { useA11yStore } from "../store/a11y-store";

export default function App() {
  const calm = useA11yStore((state) => state.calmMode);
  const sound = useA11yStore((state) => state.soundOn);
  const toggleCalm = useA11yStore((state) => state.toggleCalm);
  const toggleSound = useA11yStore((state) => state.toggleSound);
  // The scenario clock is introduced by feature 04; until then, show its zero point.
  const simTimeMs = 0;
  const [begun, setBegun] = useState(false);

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
          {begun ? (
            <motion.div key="silence" className="phase-screen" {...transition}><SilenceScreen calm={calm} /></motion.div>
          ) : (
            <motion.div key="briefing" className="phase-screen" {...transition}>
              <Briefing calm={calm} onCalm={toggleCalm} onBegin={() => setBegun(true)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
