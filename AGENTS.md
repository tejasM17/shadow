# SHADOW — Agent Rules (Codex CLI)

Pure frontend. **No backend, no API routes, no server, no database, no network fetch at runtime.** Everything is static files served by Vite.

## Read in order before writing any code
1. `context/project-overview.md` — what we build and why (maps to the problem statement)
2. `context/architecture-context.md` — state machine, stores, invariants
3. `context/ui-context.md` — tokens, type, motion, 3D, Calm Mode rules
4. `context/code-standards.md` — conventions
5. `context/ai-workflow-rules.md` — how to work spec-by-spec
6. `context/progress-tracker.md` — current state

Then implement exactly ONE file from `context/feature-specs` at a time, in numeric order.

## Non-negotiable invariants (fail the run if broken)
- INV-1 Opening = 15.0 s of near-total silence + no UI prompts. No "click to start" during it. Zero input in 15 s ⇒ run outcome `WAITED_FOR_LEADER` ⇒ straight to Incident Report.
- INV-2 No immediate feedback on any choice. No red/green, no shake, no sound sting, no score, no "wrong!". Every choice gets the SAME neutral acknowledgement animation.
- INV-3 Danger meter + countdown are driven ONLY by the scenario clock, never by choice correctness (otherwise they leak feedback).
- INV-4 Consequences live in a hidden ledger, revealed only in the Incident Report, in non-graphic language.
- INV-5 Calm Mode: zero flashing (and never > 3 flashes/s anywhere, ever), zero moving content (3D frame loop paused, CSS animations off, motion durations 0).
- INV-6 "TRAINING SIMULATION" label visible on every screen.
- INV-7 Must work at 1280×720 and 1440×900 with no scroll on the sim screen.

Update `context/progress-tracker.md` after each spec.
