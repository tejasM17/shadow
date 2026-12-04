Read `context/AGENTS.md`, `context/ui-context.md`, `context/architecture-context.md`. Use the `r3f-best-practices`, `three-best-practices` and `frontend-design` skills.

We're adding the **Building Explorer**: a zoomable, clickable 3D canvas of the whole Tower Meridian building (exterior and floors). It is the top level above the CAD Room Viewer (spec 09): Building, then Floor, then Room/Element. It opens from the Briefing ("Explore the building") and from the Report ("See it in the building"). It is never available during a run (INV-2).

## What to Install
```bash
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing camera-controls maath
npm i -D @types/three
```

## Implementation
1. **Route**: `src/app/building/page.tsx` (`"use client"`), canvas loaded with `dynamic(() => import('@/components/building/building-explorer'), { ssr: false })`. Keep the "TRAINING SIMULATION" banner.
2. **Procedural tower model** (`components/building/tower-model.tsx`, no downloaded models):
   - 18 floors × 3.4 m, a glass curtain wall (MeshPhysicalMaterial, transmission off for performance, use roughness 0.1 + env map), a concrete core, a roof with plant room, and a ground lobby with an **assembly point** in the plaza.
   - Each floor is its own group `floor-01…floor-18` with `userData = { id, label, occupants, status, notes }`. Floor 12 = fire origin (riser), Floor 14 = the player's floor.
   - Vertical elements are clickable: `stair-core-A`, `stair-core-B`, `lift-shaft`, `riser-shaft`, `refuge-floor-14`.
   - Surroundings: a low-poly city block (instanced boxes), roads, trees, a dusk sky (`<Sky>`) and `<Environment preset="city">`.
3. **Zoom and navigation** (drei `<CameraControls>`):
   - Mouse wheel / pinch zooms toward the cursor (`dollyToCursor`); drag orbits; right-drag pans; min/max distance clamps; polar angle limited so the camera never goes under the ground.
   - Zoom buttons (+ / − / fit), keys `+ - F`; `<GizmoHelper>` view cube.
   - Presets: **Street**, **Aerial**, **Floor 14**, **Fire origin (12)**.
4. **Click interactions**:
   - Hover a floor: the floor band glows amber with `<Outlines>` and a tooltip shows "Floor 14 · 38 occupants".
   - Click a floor: the camera flies to it (`fitToBox`, 1.2 s), floors above slide up (explode, lerp) to reveal its interior slab and furniture silhouettes, and a right panel shows floor info.
   - The **"Enter floor"** button (or double-click) goes to `/viewer?floor=14`, the spec 09 CAD Room Viewer.
   - Click a shaft (stairs/lift/riser): it isolates and highlights through the full height (others go X-ray at 0.2 opacity), and the panel explains its role (e.g. "Lifts recall to ground in a fire").
   - `Esc` or a breadcrumb `Building › Floor 14 › Stair B` steps back one level.
5. **Overlays** (toggle group): **Floors** labels via `<Html>`; **Egress** shows stair cores glowing green with an animated arrow path down to the assembly point; **Smoke spread** shows a static heat-colour gradient on floors 12–15 (a report-style visual, not live); **My route** (when opened from the Report) draws the player's path as a tube from floor 14 to the plaza.
6. **Look**: dusk palette from ui-context, a warm interior glow in windows (instanced emissive planes), subtle bloom + vignette (non-calm), contact shadows on the plaza.
7. **Calm Mode**: `frameloop="demand"`, instant camera moves, no explode animation, no bloom, egress arrows static.
8. **Accessibility**: a side list of floors and shafts as buttons mirrors the 3D clicks (keyboard + screen reader); focus selects the same object.
9. **Performance**: instancing for windows and city, `<Bvh>` for raycasting, `<AdaptiveDpr/>`, `<PerformanceMonitor/>`, dpr `[1, 1.75]`, merge static geometry.

## Check When Done
- Zoom by wheel, pinch, buttons and keys, toward the cursor, clamped.
- Every floor and shaft is hoverable and clickable, with the info panel.
- "Enter floor" opens the spec 09 viewer for that floor; the breadcrumb and Esc go back.
- Overlays toggle; Calm Mode freezes motion.
- Not reachable during a run; 55+ fps on a laptop; `npm run build` passes with `output: "export"`.
