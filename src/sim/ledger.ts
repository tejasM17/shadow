import type { ChoiceRecord } from "../store/sim-store";

export type ReportOutcome = "WAITED_FOR_LEADER" | "TRAPPED_BY_DELAY" | "ESCAPED_LATE" | "ESCAPED" | "ESCAPED_AND_LED";
export type Report = { outcome: ReportOutcome; totalDelaySec: number; timeline: ChoiceRecord[]; peopleAffected: string[]; lessons: string[]; firstActionSec: number };

export function buildReport(state: { outcome?: string | null; choices: ChoiceRecord[] }): Report {
  const totalDelaySec = state.choices.reduce((sum, choice) => sum + choice.consequence.delaySec + choice.hesitationSec, 0);
  const ids = new Set(state.choices.map(({ choiceId }) => choiceId));
  const flags = new Set(state.choices.flatMap(({ consequence }) => consequence.flags ?? []));
  const outcome: ReportOutcome = state.outcome === "WAITED_FOR_LEADER" ? "WAITED_FOR_LEADER" : state.outcome === "TRAPPED_BY_DELAY" || ids.has("take-lift") ? "TRAPPED_BY_DELAY" : totalDelaySec > 60 ? "ESCAPED_LATE" : flags.has("alarmRaised") && flags.has("ledOthers") && flags.has("helpedArjun") && ids.has("report-arjun") ? "ESCAPED_AND_LED" : "ESCAPED";
  return {
    outcome,
    totalDelaySec,
    timeline: state.choices,
    peopleAffected: [...new Set(state.choices.flatMap(({ consequence }) => consequence.affects))],
    firstActionSec: Math.round((state.choices[0]?.latencyMs ?? 15_000) / 1000),
    lessons: ["Raise the alarm as soon as you notice a possible fire.", "Never use a lift during a fire.", "Do not wait for confirmation before taking a safe action.", "Help people who need assistance and report their location to responders."],
  };
}
