# Code Standards
- TypeScript strict. No `any`. Scenario content is typed data in `sim/scenario.ts`, never inline JSX strings.
- Pure functions for `danger()`, `buildReport()`, `computeOutcome()` — easy to unit test.
- Components ≤ 200 lines; one component per file; kebab-case filenames.
- All timing reads `simTime` from store. Banned: `setInterval`, chained `setTimeout` for game logic.
- Accessibility: every interactive element is a `<button>`, keyboard reachable (1–4 hotkeys for choices), visible focus ring `--signal`, `aria-live="polite"` for dialogue, `role="timer"` for countdown, `role="meter"` with aria-valuenow for danger.
- Never color-only meaning; never alarming styling tied to choice correctness.
- 3D: `useFrame` must early-return when calm or paused; dispose geometries; instanced meshes for desks/chairs; dpr `[1, 1.75]`.
- No network at runtime. Fonts via Fontsource. `npm run build` must pass with zero TS errors.
