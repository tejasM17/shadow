import { useSimStore } from "../store/sim-store";

let frame = 0;
let previous: number | null = null;
let running = false;
function onFrame(now: number) {
  if (!running) return;
  if (previous !== null) useSimStore.getState().tick(now - previous);
  previous = now;
  frame = requestAnimationFrame(onFrame);
}
function onVisibilityChange() {
  if (document.hidden) {
    useSimStore.getState().pauseForVisibility();
    pause();
  } else if (useSimStore.getState().phase !== "BRIEFING" && useSimStore.getState().phase !== "REPORT") start();
}
export function start() {
  if (running) return;
  running = true; previous = null; frame = requestAnimationFrame(onFrame);
}
export function pause() {
  running = false; previous = null; cancelAnimationFrame(frame);
}
export function reset() { pause(); useSimStore.getState().reset(); }
if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibilityChange);
