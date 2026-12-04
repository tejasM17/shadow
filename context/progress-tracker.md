# Progress Tracker
## Phase
- Next: feature 06

## Done
| # | Feature | Key locations |
|---|---|---|
| 01 | Foundation design system | `src/index.css`, `src/app/App.tsx`, `src/main.tsx`, `src/lib/utils.ts`, `vite.config.ts`, `tsconfig.json` |
| 02 | Shell, accessibility, Calm Mode | `src/app/App.tsx`, `src/store/a11y-store.ts`, `src/components/shell/`, `src/lib/flash.ts` |
| 03 | 3D office scene | `src/components/scene/`, `src/app/silence-screen.tsx`, `src/index.css` |
| 04 | Silence engine and clock | `src/sim/clock.ts`, `src/sim/machine.ts`, `src/store/sim-store.ts`, `src/app/App.tsx`, `src/app/silence-screen.tsx` |
| 05 | HUD danger meter and countdown | `src/sim/danger.ts`, `src/components/hud/`, `src/app/silence-screen.tsx`, `src/store/sim-store.ts`, `src/index.css` |

## Verification notes
- Feature 03 production build passes after adding the `postprocessing` peer dependency required by `@react-three/postprocessing`.
- Integrated laptop GPU frame rate and zero-frame Calm Mode behavior require an interactive browser/devtools run and remain unverified here.
- Scene rails are implemented as `desk`, `corridor`, `lifts`, `stairs`, and `street`; later scenario acts can select them when act state is introduced.
- Feature 04 implementation is wired; interactive timing, visibility pause/resume, and generated audio remain to be verified in a browser. The incident report screen is a temporary outcome line pending feature 07.
- Feature 05 production build and danger time-only unit check pass. Interactive hotkeys, screen reader announcements, calm-mode rendering, and laptop layout still need browser verification.

## Open questions
- (none)
