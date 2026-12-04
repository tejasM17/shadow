import { useEffect, useState } from "react";
import { useA11yStore } from "../store/a11y-store";

export const MAX_FLASH_HZ = 3;

/** Returns a gated visibility state for rare decorative flashes. */
export function useFlash(hz: number) {
  const calm = useA11yStore((state) => state.calmMode);
  const safeHz = Math.min(Math.max(hz, 0), 1, MAX_FLASH_HZ);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (calm || safeHz <= 0) {
      setVisible(true);
      return;
    }

    let frame = 0;
    let lastChange = 0;
    const frameTick = (now: number) => {
      if (now - lastChange >= 1000 / safeHz) {
        setVisible((current) => !current);
        lastChange = now;
      }
      frame = requestAnimationFrame(frameTick);
    };
    frame = requestAnimationFrame(frameTick);
    return () => cancelAnimationFrame(frame);
  }, [calm, safeHz]);

  return calm || safeHz <= 0 ? true : visible;
}
