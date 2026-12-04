# Progress Tracker
## Phase
- Next: complete

## Done
| # | Feature | Key locations |
|---|---|---|
| 01 | Foundation design system | `src/index.css`, `src/app/App.tsx`, `src/main.tsx`, `src/lib/utils.ts`, `vite.config.ts`, `tsconfig.json` |
| 02 | Shell, accessibility, Calm Mode | `src/app/App.tsx`, `src/store/a11y-store.ts`, `src/components/shell/`, `src/lib/flash.ts` |
| 03 | 3D office scene | `src/components/scene/`, `src/app/silence-screen.tsx`, `src/index.css` |
| 04 | Silence engine and clock | `src/sim/clock.ts`, `src/sim/machine.ts`, `src/store/sim-store.ts`, `src/app/App.tsx`, `src/app/silence-screen.tsx` |
| 05 | HUD danger meter and countdown | `src/sim/danger.ts`, `src/components/hud/`, `src/app/silence-screen.tsx`, `src/store/sim-store.ts`, `src/index.css` |
| 06 | Scenario dialogue and authority | `src/sim/scenario.ts`, `src/store/sim-store.ts`, `src/components/dialogue/`, `src/components/hud/action-bar.tsx`, `src/app/silence-screen.tsx`, `src/illustrations/portrait-*.tsx`, `src/index.css` |
| 08 | Polish, audio, QA, static deploy | `src/lib/audio.ts`, `src/app/briefing.tsx`, `src/app/App.tsx`, `index.html`, `public/`, `dist.zip` |
| 11 | Building 3D explorer | `src/app/building/`, `src/components/building/`, `src/app/App.tsx`, `src/components/viewer/cad-viewer.tsx`, `src/components/scene/floor-model.tsx`, `src/index.css` |
| 11a | Floor 12 fire and smoke explorer overlay | `src/components/building/fire-floor-12.tsx`, `src/components/building/tower-model.tsx`, `src/components/building/building-explorer.tsx` |

## Verification notes
- Feature 03 production build passes after adding the `postprocessing` peer dependency required by `@react-three/postprocessing`.
- Integrated laptop GPU frame rate and zero-frame Calm Mode behavior require an interactive browser/devtools run and remain unverified here.
- Scene rails are implemented as `desk`, `corridor`, `lifts`, `stairs`, and `street`; later scenario acts can select them when act state is introduced.
- Feature 04 implementation is wired; interactive timing, visibility pause/resume, and generated audio remain to be verified in a browser. The incident report screen is a temporary outcome line pending feature 07.
- Feature 05 production build and danger time-only unit check pass. Interactive hotkeys, screen reader announcements, calm-mode rendering, and laptop layout still need browser verification.
- Feature 06 production build passes. Browser MCP confirmed the sim launches, the first beat renders, and a choice advances into the Authority beat; screenshot review confirmed the dialogue card, choices, HUD, and persistent training banner are visible. Full keyboard-only act flow and the remaining beats need further interactive verification. Consequence records remain in the store and are not rendered in the sim UI.
- Feature 07 implemented: `src/components/report/incident-report.tsx` renders the paper report, reconstruction timeline, route cross section, stats, responder guidance, Replay, and Print / Save PDF. `src/sim/ledger.ts` computes all five outcomes and report stats; `src/sim/ledger.test.mjs` covers every outcome. Production build and both Node tests pass. Browser MCP confirmed the 15 second wait report renders and Replay returns to a clean briefing. The report was inspected at 1725×808; interactive choice-path and print rendering remain to be checked.
- Feature 08 implemented: generated Web Audio is unlocked by Begin shift and its master gain follows Sound; HVAC and the detector chirp use scenario time, PA chime follows the authority beat, and the distant alarm starts only after `pull-alarm`. Every choice receives the same quiet tick. Briefing gets calm-aware magnetic hover, pointer light, skip link, favicon, title, description, and OG SVG/PNG assets. Production build passes; Vite reports the existing 1.59 MB minified JS chunk warning. `dist.zip` contains the production build. Live production URL: https://shadow-ten-sepia.vercel.app (unauthenticated request returned HTTP 200).

### Feature 08 QA matrix
- [x] 15 s idle → wait outcome report (Chrome)
- [x] Choice acknowledgement and UI tick use the same neutral path for every choice; no choice-result meter coupling (code review)
- [x] Danger and countdown derive from scenario time (code review)
- [x] Misleading, calm authority line is present (code review)
- [x] Calm Mode disables CSS/motion and selects demand-rendered R3F (code review)
- [x] Flash animations reviewed: meter glow is 1 Hz; no alarm strobe is used
- [x] Replay completed across 3 consecutive wait/report cycles (Chrome)
- [x] Persistent training label present in briefing, sim, and report (Chrome + code review)
- [x] 1280×720 and 1440×900 layout fit; briefing captured at both sizes, sim HUD positioning reviewed against the same viewport CSS
- [x] Chrome console checked: no uncaught errors; only a Three.js deprecation warning
- [x] Runtime request log contains same-origin app assets only; static source audit finds no runtime fetch/XHR/WebSocket; interaction uses bundled assets after load
- [x] Lighthouse accessibility: 100; no failed accessibility audits
- [ ] Edge and Firefox cross-browser pass (Edge is not installed; Firefox headless crashed in this environment)

- Feature 10 implemented: `src/lib/audio.ts` now unlocks Web Audio and primes speech synthesis synchronously from Begin shift, generates local ambient/chirp/chime/alarm audio, links the master to Sound, and ducks ambience during dialogue. `src/lib/voice.ts` waits for voices with a 1.5 s fallback and speaks scenario lines with Raghavan/Priya/Arjun profiles; dialogue captions remain present and Enter cancels speech while completing the typewriter. A development-only `?audiotest` panel can unlock audio, play the chime and sample voices, and list available voices. Production build passes. Fresh Chrome, Edge and Firefox audibility and voice availability checks remain outstanding; `public/voice/*.mp3` fallback was optional and is not configured.

- Feature 11 implemented: a lazy Vite chunk provides the Building Explorer from Briefing and Incident Report, with a procedural 18-floor tower, clickable floors and vertical shafts, camera presets and zoom, keyboard controls, view cube, side list, floor inspection/explode, egress, static smoke spread, and report route overlays. Enter floor passes its level to the CAD viewer. Shaft selection raises an X-ray core; all screen navigation is phase-guarded away from active runs. Calm Mode selects demand rendering, disables CSS motion, uses instant camera movement and omits animated effects. `npm run build` passes. Browser interaction, pinch/wheel aiming, laptop frame rate, and screen reader behavior remain unverified. The building scene uses local procedural geometry and lighting (no remote environment texture). Vite has no `output: "export"` option; its production `dist/` is the static export.
- Floor 12 fire overlay: added an instanced shader flame plume at the electrical riser, procedural radial smoke sprites rising above the facade, static upper-floor haze, emissive window panes, a smooth low-frequency orange point light, and slow embers. The Fire overlay toggle is available in the Building Explorer, with Floor 12 info labeled “Fire origin · electrical riser · 16:44”. Calm Mode freezes the effect and the canvas uses demand rendering; Bloom at luminance threshold 0.8 is omitted in Calm Mode. The effect is mounted only in the existing Briefing/Report-only explorer. `npm run build` passes; interactive visual quality and laptop frame rate remain unverified.

## Open questions
- Edge and Firefox cross-browser verification remains for a machine with working browser installs. Lighthouse passed at 100; the app’s static bundle and same-origin request audit support offline use after the initial load.
- Feature 09 partially implemented: added a lazy Vite viewer screen, entry points from Briefing and Incident Report, phase guard excluding active runs, CAD floor metadata/model, orbit/walk/plan modes, render styles, selection inspector/tree, layer visibility, section/explode controls, screenshot, reset, hover outlines, and demand rendering in Calm Mode. `npm run build` passes. Remaining gaps: office sim still uses its original scene geometry rather than the CAD model; report route tube, functional two-point measure tool, mobile walk controls, and true damping-free orbit in Calm Mode need follow-up. Laptop frame rate and viewer interactions are unverified. Vite is the static export mechanism in this repo; Next.js `output: "export"` does not apply.
