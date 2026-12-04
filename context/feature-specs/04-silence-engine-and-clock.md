Read `../../AGENTS.md` and `context/architecture-context.md`.

We're building the scenario clock, phase machine and the deliberate 15-second silence (the heart of the PS).

## Implementation
1. `sim/clock.ts`: single rAF loop → `store.tick(dt)`; `start()`, `pause()`, `reset()`. Pauses on `visibilitychange` hidden (and records it — not a fail).
2. `store/sim-store.ts`: `phase`, `simTime`, `silenceStartedAt`, `firstInputAt`, `choices: ChoiceRecord[]`, `ledger`, actions `advance()`, `recordChoice()`, `reset()`.
3. `sim/machine.ts`: transitions exactly as architecture-context.md.
4. **SILENCE phase** (begins after `Begin shift`):
   - UI fades to the scene only; HUD hidden except banner and a tiny, low-contrast "⋯ look around" button bottom-centre at 30% opacity (never pulses, never tooltips). It is reachable by Tab and `Space`.
   - Audio (if sound on): Web Audio HVAC brown-noise at very low gain; at 9.0 s a single smoke-detector chirp (one beep, not a strobe).
   - Any meaningful input (click on look-around, Space/Enter, pressing 1–4) = `firstInputAt`, recorded as decision "acted on your own" with latency. → ACT1.
   - Mouse movement alone does NOT count (being present ≠ acting).
   - At 15.000 s with no input → record outcome `WAITED_FOR_LEADER`, 1.2 s slow fade to black, show one serif line "You waited for someone else to lead." then → REPORT.
   - This is deliberate: add a code comment block `// INTENTIONAL: silence is the test (PS §1)`. No loading spinner, no hints.
5. Countdown (180 s) starts at end of SILENCE. Expiry in any act → outcome `TRAPPED_BY_DELAY` → REPORT.
6. Unit tests (vitest) for machine transitions + silence timeout using a fake clock.

## Check When Done
- Doing nothing for 15 s always reaches the report with WAITED_FOR_LEADER.
- Acting at 14.9 s proceeds; latency recorded.
- Tab-away pauses, return resumes exactly.
- No setTimeout drives game logic.
