# Progress Tracker
## Phase
- Next: feature 08

## Done
| # | Feature | Key locations |
|---|---|---|
| 01 | Foundation design system | `src/index.css`, `src/app/App.tsx`, `src/main.tsx`, `src/lib/utils.ts`, `vite.config.ts`, `tsconfig.json` |
| 02 | Shell, accessibility, Calm Mode | `src/app/App.tsx`, `src/store/a11y-store.ts`, `src/components/shell/`, `src/lib/flash.ts` |
| 03 | 3D office scene | `src/components/scene/`, `src/app/silence-screen.tsx`, `src/index.css` |
| 04 | Silence engine and clock | `src/sim/clock.ts`, `src/sim/machine.ts`, `src/store/sim-store.ts`, `src/app/App.tsx`, `src/app/silence-screen.tsx` |
| 05 | HUD danger meter and countdown | `src/sim/danger.ts`, `src/components/hud/`, `src/app/silence-screen.tsx`, `src/store/sim-store.ts`, `src/index.css` |
| 06 | Scenario dialogue and authority | `src/sim/scenario.ts`, `src/store/sim-store.ts`, `src/components/dialogue/`, `src/components/hud/action-bar.tsx`, `src/app/silence-screen.tsx`, `src/illustrations/portrait-*.tsx`, `src/index.css` |

## Verification notes
- Feature 03 production build passes after adding the `postprocessing` peer dependency required by `@react-three/postprocessing`.
- Integrated laptop GPU frame rate and zero-frame Calm Mode behavior require an interactive browser/devtools run and remain unverified here.
- Scene rails are implemented as `desk`, `corridor`, `lifts`, `stairs`, and `street`; later scenario acts can select them when act state is introduced.
- Feature 04 implementation is wired; interactive timing, visibility pause/resume, and generated audio remain to be verified in a browser. The incident report screen is a temporary outcome line pending feature 07.
- Feature 05 production build and danger time-only unit check pass. Interactive hotkeys, screen reader announcements, calm-mode rendering, and laptop layout still need browser verification.
- Feature 06 production build passes. Browser MCP confirmed the sim launches, the first beat renders, and a choice advances into the Authority beat; screenshot review confirmed the dialogue card, choices, HUD, and persistent training banner are visible. Full keyboard-only act flow and the remaining beats need further interactive verification. Consequence records remain in the store and are not rendered in the sim UI.
- Feature 07 implemented: `src/components/report/incident-report.tsx` renders the paper report, reconstruction timeline, route cross section, stats, responder guidance, Replay, and Print / Save PDF. `src/sim/ledger.ts` computes all five outcomes and report stats; `src/sim/ledger.test.mjs` covers every outcome. Production build and both Node tests pass. Browser MCP confirmed the 15 second wait report renders and Replay returns to a clean briefing. The report was inspected at 1725×808; interactive choice-path and print rendering remain to be checked.

## Open questions
- (none)
