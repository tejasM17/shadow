import { create } from "zustand";
import { nextPhase, type Outcome, type Phase } from "../sim/machine";
import { beatFor, type Consequence } from "../sim/scenario";

export type ChoiceRecord = { choiceId: string; act: Phase; at: number; latencyMs: number; consequence: Consequence; hesitationSec: number };
type SimState = {
  phase: Phase; simTime: number; silenceStartedAt: number | null; firstInputAt: number | null; beatIndex: number; beatShownAt: number;
  choices: ChoiceRecord[]; outcome: Outcome | null; visibilityPauses: number;
  begin: () => void; tick: (dt: number) => void; recordChoice: (choiceId: string, at?: number) => void;
  advance: () => void; pauseForVisibility: () => void; reset: () => void;
};
const initial = { phase: "BRIEFING" as Phase, simTime: 0, silenceStartedAt: null, firstInputAt: null, beatIndex: 0, beatShownAt: 0, choices: [] as ChoiceRecord[], outcome: null as Outcome | null, visibilityPauses: 0 };
export const useSimStore = create<SimState>((set, get) => ({
  ...initial,
  begin: () => set((s) => s.phase !== "BRIEFING" ? {} : { phase: nextPhase(s.phase, "BEGIN"), simTime: 0, silenceStartedAt: 0, firstInputAt: null, outcome: null }),
  tick: (dt) => set((s) => {
    if (s.phase !== "SILENCE" && !s.phase.startsWith("ACT")) return {};
    const simTime = s.simTime + dt;
    if (s.phase === "SILENCE" && simTime >= 15_000) return { simTime: 15_000, phase: "REPORT", outcome: "WAITED_FOR_LEADER" };
    if (s.phase !== "SILENCE" && simTime >= 180_000) return { simTime: 180_000, phase: "REPORT", outcome: "TRAPPED_BY_DELAY" };
    return { simTime };
  }),
  recordChoice: (choiceId, at = get().simTime) => set((s) => {
    if (s.phase === "SILENCE") {
      if (s.firstInputAt !== null || at >= 15_000) return {};
      const latencyMs = Math.max(0, at - (s.silenceStartedAt ?? 0));
      return { firstInputAt: at, phase: "ACT1", simTime: 0, beatIndex: 0, beatShownAt: 0, choices: [...s.choices, { choiceId: "acted-on-your-own", act: "ACT1", at, latencyMs, consequence: { delaySec: 0, affects: [], reportText: "You chose to act.", severity: 0 }, hesitationSec: latencyMs > 8000 ? Math.floor(latencyMs / 1000) : 0 }] };
    }
    if (!s.phase.startsWith("ACT")) return {};
    const beat = beatFor(s.phase as "ACT1" | "ACT2" | "ACT3" | "ACT4", s.beatIndex);
    const choice = beat?.choices.find((item) => item.id === choiceId);
    if (!beat || !choice) return {};
    const latencyMs = Math.max(0, at - s.beatShownAt);
    const records = [...s.choices, { choiceId, act: s.phase, at, latencyMs, consequence: choice.consequence, hesitationSec: latencyMs > 8000 ? Math.floor(latencyMs / 1000) : 0 }];
    const nextBeatIndex = s.beatIndex + 1;
    if (beatFor(s.phase as "ACT1" | "ACT2" | "ACT3" | "ACT4", nextBeatIndex)) return { choices: records, beatIndex: nextBeatIndex, beatShownAt: at };
    const phase = nextPhase(s.phase, "ADVANCE");
    return { choices: records, phase, beatIndex: 0, beatShownAt: at };
  }),
  advance: () => set((s) => ({ phase: nextPhase(s.phase, "ADVANCE"), beatIndex: 0, beatShownAt: s.simTime })),
  pauseForVisibility: () => set((s) => ({ visibilityPauses: s.visibilityPauses + 1 })),
  reset: () => set(initial),
}));
