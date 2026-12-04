Read `../../AGENTS.md` and `context/ui-context.md`.

We're building the live danger meter, visible countdown and the action bar.

## Implementation
1. `sim/danger.ts`: pure `danger(tMs)` per architecture-context. Plus `dangerLabel(v)`: `Normal · Elevated · Serious · Critical` (labels sound bureaucratic/calm on purpose).
2. `hud/danger-meter.tsx`: right-side vertical glass capsule, 260px tall. Fill gradient amber→ember, a thin smoke texture (SVG turbulence) inside, numeric `%` in mono, label under. `role="meter" aria-valuemin=0 aria-valuemax=100 aria-valuenow`. Smooth spring update (non-calm); stepwise 1 s in calm. Over 85 a gentle 1 Hz glow pulse (none in calm). Reads ONLY time (INV-3) — add test that choices don't change it.
3. `hud/countdown.tsx`: bottom-left `02:41` mono 40px, caption "until stairwells are impassable (est.)". `role="timer" aria-live="off"`; announce via polite live region only at 120/60/30 s. Last 30 s: digits turn ember — no blinking.
4. `hud/action-bar.tsx`: 2–4 choice buttons, glass, numbered 1–4 hotkeys, icon + short verb label. ON CHOOSE: identical neutral ack for every option (button compresses 0.97, label "Noted." for 700 ms, then next beat). Absolutely no correctness colouring (INV-2).
5. HUD entrance: stagger 80 ms fade-up after SILENCE ends.

## Check When Done
- Meter and countdown advance identically regardless of choices (test).
- Hotkeys 1–4 work; screen reader announces meter value.
- In Calm Mode no glow, no spring, no motion.
