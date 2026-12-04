Read `../../AGENTS.md`, `context/ui-context.md` and `context/architecture-context.md`.

We're building the app shell, the persistent Training Simulation label, and the accessibility controls (Calm Mode, Sound).

## Implementation
1. `store/a11y-store.ts` (zustand): `calmMode`, `soundOn`, `toggleCalm()`, `toggleSound()`. Init `calmMode` from `matchMedia('(prefers-reduced-motion: reduce)')`; persist choice in localStorage inside try/catch only.
2. Effect: sync `document.documentElement.dataset.calm`. Wrap app in `<MotionConfig reducedMotion={calm ? 'always' : 'user'}>`.
3. `components/shell/training-banner.tsx`: fixed top strip on EVERY phase: `● TRAINING SIMULATION — no real emergency is occurring` (signal green dot, mono 11px). Never hideable.
4. `components/shell/top-bar.tsx`: left brand "SHADOW", center in-world clock (16:47:xx derived from simTime), right: Calm Mode `Switch` (label + tooltip "Removes flashing and stops all motion"), Sound `Switch`. Shortcuts: `C` calm, `M` mute.
5. `app/App.tsx`: phase router with `AnimatePresence` cross-fade (opacity + blur 8px, 600ms; 0ms in calm).
6. **Briefing screen**: big serif title "Nobody is coming to tell you what to do.", 3 lines: what this is, non-graphic content note, "This is a training simulation." Buttons: `Begin shift` (primary amber), Calm Mode switch duplicated here. Small illustrated SVG of Tower Meridian at dusk (custom, slow window-light twinkle ≤ 1 change/s; static in calm).
7. Layout: `h-dvh overflow-hidden` grid; verify 1280×720 and 1440×900.
8. Global flash guard util `lib/flash.ts`: `MAX_FLASH_HZ = 3`; any blink/strobe component must use `useFlash(hz)` which clamps to ≤ 1 Hz normally and returns static in calm.

## Check When Done
- Banner visible on every phase.
- Calm toggle instantly stops all CSS/motion animation; persists on reload.
- Keyboard: Tab order sane, focus ring visible, C/M shortcuts work.
- No horizontal scroll at 1280×720.
