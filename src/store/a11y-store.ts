import { create } from "zustand";

type A11yState = {
  calmMode: boolean;
  soundOn: boolean;
  toggleCalm: () => void;
  toggleSound: () => void;
};

function initialCalmMode() {
  try {
    const saved = localStorage.getItem("shadow-calm-mode");
    if (saved !== null) return saved === "true";
  } catch { /* Storage may be unavailable. */ }
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const useA11yStore = create<A11yState>((set) => ({
  calmMode: initialCalmMode(),
  soundOn: true,
  toggleCalm: () => set((state) => {
    const calmMode = !state.calmMode;
    try { localStorage.setItem("shadow-calm-mode", String(calmMode)); } catch { /* Storage may be unavailable. */ }
    return { calmMode };
  }),
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),
}));
