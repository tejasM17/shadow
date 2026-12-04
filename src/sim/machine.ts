export type Phase = "BRIEFING" | "SILENCE" | "ACT1" | "ACT2" | "ACT3" | "ACT4" | "REPORT";
export type Outcome = "WAITED_FOR_LEADER" | "TRAPPED_BY_DELAY";

export function nextPhase(phase: Phase, event: "BEGIN" | "INPUT" | "ADVANCE" | "SILENCE_TIMEOUT" | "CLOCK_EXPIRED"): Phase {
  if (event === "CLOCK_EXPIRED" || event === "SILENCE_TIMEOUT") return "REPORT";
  if (phase === "BRIEFING" && event === "BEGIN") return "SILENCE";
  if (phase === "SILENCE" && event === "INPUT") return "ACT1";
  if (event === "ADVANCE") {
    if (phase === "ACT1") return "ACT2";
    if (phase === "ACT2") return "ACT3";
    if (phase === "ACT3") return "ACT4";
    if (phase === "ACT4") return "REPORT";
  }
  return phase;
}
