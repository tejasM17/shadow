import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReport } from "./ledger.ts";

const choice = (choiceId, { delaySec = 0, flags = [], latencyMs = 0 } = {}) => ({
  choiceId,
  act: "ACT1",
  at: 0,
  latencyMs,
  hesitationSec: 0,
  consequence: { delaySec, flags, affects: [], reportText: "Recorded consequence.", severity: 0 },
});

test("all five report outcomes can be reached from the ledger", () => {
  const cases = [
    [{ outcome: "WAITED_FOR_LEADER", choices: [] }, "WAITED_FOR_LEADER"],
    [{ outcome: "TRAPPED_BY_DELAY", choices: [] }, "TRAPPED_BY_DELAY"],
    [{ choices: [choice("wait", { delaySec: 61 })] }, "ESCAPED_LATE"],
    [{ choices: [choice("leave-now")] }, "ESCAPED"],
    [{ choices: [choice("pull-alarm", { flags: ["alarmRaised"] }), choice("lead-colleagues", { flags: ["ledOthers"] }), choice("help-arjun", { flags: ["helpedArjun"] }), choice("report-arjun")] }, "ESCAPED_AND_LED"],
  ];
  for (const [state, expected] of cases) assert.equal(buildReport(state).outcome, expected);
});
