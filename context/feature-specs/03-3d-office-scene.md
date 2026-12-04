Read `../../AGENTS.md` and `context/ui-context.md`. Use the `r3f-best-practices` and `three-best-practices` skills.

We're building the custom illustrated 3D world: a low-poly Floor 14 open office at dusk.

## Implementation
1. `scene/office-scene.tsx`: `<Canvas dpr={[1,1.75]} frameloop={calm ? 'demand' : 'always'} shadows={false}>`. Fixed camera FOV 35, stylised orthographic-feel.
2. Geometry, procedurally built (no downloaded models): floor slab, glass curtain wall with city silhouette plane (custom SVG texture of skyline), 12 desks + chairs via `<Instances>`, user's desk with glowing monitor (emissive), corridor door, EXIT sign (green emissive), lift doors, stairwell A & B doors, a wheelchair placeholder shape for Arjun, plants. Palette: ink/dusk with amber lamps.
3. `scene/lights.tsx`: warm key light + hemisphere; driven by `danger` (read from store via selector, not React state per frame): colour lerp amber → smoke grey-blue, intensity down as danger rises. This is the ONLY world reaction — it's time-based (INV-3).
4. `scene/smoke.tsx`: 40–60 instanced soft sprite planes near ceiling, height drops with danger; drift via `useFrame` (skip if calm). Fog density = danger-mapped.
5. `scene/camera-rig.tsx`: named rails `desk`, `corridor`, `lifts`, `stairs`, `street`; on act change, `CameraControls`/lerp over 1.6 s (instant in calm). Subtle idle breathing sway (off in calm).
6. Postprocessing (non-calm only, keep cheap): Vignette + subtle Noise. Skip Bloom if FPS < 50.
7. `drei` `<PerformanceMonitor>` to drop dpr; `<AdaptiveDpr>`.
8. During SILENCE: monitor flicker ≤ 1 Hz, one distant chirp light. Nothing else moves.

## Check When Done
- 60 fps on integrated laptop GPU at 1440×900 (check with r3f-perf in dev).
- Calm Mode: zero frames rendered after toggle except on state change (`invalidate()`).
- Camera moves to each rail; no models loaded from network.
