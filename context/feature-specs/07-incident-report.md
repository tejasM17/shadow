Read `../../AGENTS.md`, `context/ui-context.md`, `context/architecture-context.md`.

We're building the unforgettable final Incident Report and Replay.

## Implementation
1. `sim/ledger.ts` `buildReport(state)` → `{ outcome, totalDelaySec, timeline[], peopleAffected, lessons[] }`. Outcome rules:
   - Silence timeout → `WAITED_FOR_LEADER`
   - Countdown expired or lift chosen → `TRAPPED_BY_DELAY`
   - totalDelay > 60 → `ESCAPED_LATE`
   - else `ESCAPED`; with `alarmRaised && ledOthers && helped Arjun && reported` → `ESCAPED_AND_LED`.
2. Visual: switch to the **paper** register. Header: `INCIDENT REPORT · TOWER MERIDIAN · FLOOR 14 · CASE TS-0447 · TRAINING SIMULATION` stamp. Huge serif verdict line, e.g. *"You waited 15 seconds for someone else to lead. No one did."* / *"You left. Eleven people left because you did."*
3. **Reconstruction timeline**: vertical, each row reveals on scroll/stagger: mono timestamp (16:47:09), what you did, "what it actually caused" (delayed consequence), who it affected, a one-line research note (normalcy bias, authority bias, bystander effect, milling). The Authority row explicitly reveals: *"Facilities Control's message was based on an outdated sensor reading. Calm and competent is not the same as correct."*
4. **Building cross-section SVG** (custom): 3 floors, animated path of your route drawn (stroke-dashoffset), dots for Priya/Arjun with their outcomes (non-graphic: "evacuated safely", "rescued by firefighters after 22 minutes", "reached refuge point and was assisted").
5. Stat strip: Total delay · People your choices affected · Time to first action.
6. "What real responders want you to know" — 4 short, practical points (raise alarm, never lift, don't wait for confirmation, help those who need assistance and report their location).
7. **Replay** button (primary, also `R` key): full reset of sim + clock + ledger + scene camera → BRIEFING. Also "Print / Save PDF" (window.print with print CSS).
8. Language rule: no injury, no death descriptions, no gore. Use "was not able to leave in time", "was assisted", "evacuated".
9. Motion: staged reveal (300 ms stagger); calm → all visible at once.

## Check When Done
- Every choice made appears with its delayed consequence.
- All 5 outcomes reachable (write a test per outcome).
- Replay returns to a pristine state (second run identical to first).
- Print view is clean A4.
