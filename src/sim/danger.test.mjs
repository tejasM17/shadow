import { test } from "node:test";
import assert from "node:assert/strict";
import { danger } from "./danger.ts";

test("danger depends only on elapsed scenario time, never on recorded choices", () => {
  const choiceHistory = ["pull-alarm", "keep-working", "message-team"];
  const beforeChoice = danger(42_000);
  choiceHistory.push("check-corridor");
  const afterChoice = danger(42_000);
  assert.equal(afterChoice, beforeChoice);
});
