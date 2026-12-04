# Architecture

## Stack
| Layer | Tech |
|---|---|
| Build | Vite 6 + React 19 + TypeScript (static `dist/`, no server) |
| Style | Tailwind CSS v4 + shadcn/ui (Button, Dialog, Switch, Tooltip, Progress, Separator) |
| 3D | three + @react-three/fiber + @react-three/drei (+ @react-three/postprocessing, optional) |
| Motion | `motion` (Framer Motion) |
| State | zustand (with `subscribeWithSelector`) |
| Audio | Web Audio API (generated tones, no files required) |
| Icons | lucide-react |
| Fonts | Fontsource (bundled, offline-safe): Instrument Serif, Inter Tight, JetBrains Mono |

## Folder layout
```
src/
  app/App.tsx              # phase router
  sim/
    clock.ts               # single rAF-driven scenario clock (pausable)
    machine.ts             # phase state machine
    scenario.ts            # data: acts, choices, dialogue, consequences (PURE DATA)
    ledger.ts              # hidden consequence ledger + report builder
    danger.ts              # danger(t) curve, pure function
  store/
    sim-store.ts           # phase, clock, choices, ledger
    a11y-store.ts          # calmMode, sound, reducedMotion
  components/
    shell/  (TrainingBanner, TopBar, LaptopFrame)
    hud/    (DangerMeter, Countdown, ActionBar)
    scene/  (OfficeScene, Smoke, Lights, CameraRig)
    dialogue/ (DialogueCard, PASpeaker, Portrait*.svg)
    report/ (IncidentReport, TimelineRow, OutcomeCard)
    ui/     (shadcn — do not edit)
  illustrations/ (hand-made SVG React components)
```

## Phase state machine
`BRIEFING → SILENCE → ACT1 → ACT2 → ACT3 → ACT4 → REPORT`
`SILENCE --(15s, no input)--> REPORT (outcome WAITED_FOR_LEADER)`
`ANY ACT --(countdown hits 0)--> REPORT (outcome TRAPPED_BY_DELAY)`
`REPORT --Replay--> BRIEFING (full reset)`

## Clock
- One `requestAnimationFrame` loop updates `simTime` (ms) in the store. All timers derive from `simTime` — never `setTimeout` chains (so pause/replay is exact).
- Scenario total budget: **180 s** countdown starting at the end of SILENCE ("time until stairwells become impassable").
- Hidden: every choice records `{id, atSimTime, decisionLatencyMs}`.

## Danger
`danger(t) = clamp(0,100, 8 + 92 * smoothstep(0, 195s, t))` — pure function of time. Choices NEVER modify it (INV-3). Choices modify hidden `ledger.delaySeconds`, `ledger.peopleAffected`, `ledger.flags`.

## Ledger model
```ts
type Consequence = { id: string; delaySec: number; affects: string[]; reportText: string; research: string; severity: 0|1|2|3 };
type ChoiceRecord = { choiceId: string; act: Act; at: number; latencyMs: number; consequence: Consequence };
type Outcome = 'WAITED_FOR_LEADER'|'TRAPPED_BY_DELAY'|'ESCAPED_LATE'|'ESCAPED'|'ESCAPED_AND_LED';
```
Final outcome = computed only in `buildReport()`.

## Invariants
See AGENTS.md INV-1..7. Also: no `fetch`, no `localStorage` requirement (may store calmMode preference in try/catch).
