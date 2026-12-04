import { create } from "zustand";
import { nextPhase, type Outcome, type Phase } from "../sim/machine";

export type ChoiceRecord = { choiceId: string; act: Phase; at: number; latencyMs: number };
type SimState = {
  phase: Phase; simTime: number; silenceStartedAt: number | null; firstInputAt: number | null;
  choices: ChoiceRecord[]; outcome: Outcome | null; visibilityPauses: number;
  begin: () => void; tick: (dt: number) => void; recordChoice: (choiceId: string, at?: number) => void;
  advance: () => void; pauseForVisibility: () => void; reset: () => void;
};
const initial = { phase: "BRIEFING" as Phase, simTime: 0, silenceStartedAt: null, firstInputAt: null, choices: [] as ChoiceRecord[], outcome: null as Outcome | null, visibilityPauses: 0 };

export const useSimStore = create<SimState>((set, get) => ({
  ...initial,
  begin: () => set((state) => state.phase !== "BRIEFING" ? {} : { phase: nextPhase(state.phase, "BEGIN"), simTime: 0, silenceStartedAt: 0, firstInputAt: null, outcome: null }),
  tick: (dt) => set((state) => {
    if (state.phase !== "SILENCE" && !["ACT1", "ACT2", "ACT3", "ACT4"].includes(state.phase)) return {};
    const simTime = state.simTime + dt;
    if (state.phase === "SILENCE" && simTime >= 15_000) return { simTime: 15_000, phase: nextPhase(state.phase, "SILENCE_TIMEOUT"), outcome: "WAITED_FOR_LEADER" };
    if (state.phase !== "SILENCE" && simTime >= 180_000) return { simTime: 180_000, phase: nextPhase(state.phase, "CLOCK_EXPIRED"), outcome: "TRAPPED_BY_DELAY" };
    return { simTime };
  }),
  recordChoice: (choiceId, at = get().simTime) => set((state) => {
    if (state.phase === "SILENCE") {
      if (state.firstInputAt !== null || at >= 15_000) return {};
      const latencyMs = Math.max(0, at - (state.silenceStartedAt ?? 0));
      return { firstInputAt: at, phase: nextPhase(state.phase, "INPUT"), choices: [...state.choices, { choiceId, act: "ACT1", at, latencyMs }], simTime: 0 };
    }
    if (!state.phase.startsWith("ACT")) return {};
    return { choices: [...state.choices, { choiceId, act: state.phase, at, latencyMs: 0 }] };
  }),
  advance: () => set((state) => ({ phase: nextPhase(state.phase, "ADVANCE") })),
  pauseForVisibility: () => set((state) => ({ visibilityPauses: state.visibilityPauses + 1 })),
  reset: () => set(initial),
}));
