Read `context/AGENTS.md`, `../ui-context.md`, `context/architecture-context.md`. Use the `r3f-best-practices`, `three-best-practices` and `frontend-design` skills.

We're adding a **CAD Room Viewer**: a full-screen canvas where users can explore the 3D Floor 14 office like a rendered CAD model, from outside and from inside, and inspect every element. It opens from the Briefing screen ("Explore the floor") and from the Incident Report ("Inspect the building"). It is **never available during a run** (no hints, INV-2).

## What to Install
```bash
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing camera-controls zustand
npm i -D @types/three r3f-perf
```

## Implementation
1. **Route/screen**: `src/app/viewer/page.tsx` (`"use client"`), canvas loaded with `dynamic(() => import('@/components/viewer/cad-viewer'), { ssr: false })`. Keep the "TRAINING SIMULATION" banner.
2. **Shared model**: refactor the office into `components/scene/floor-model.tsx` so the sim and the viewer render the SAME geometry. Every element is a named group with `userData = { id, name, category, material, dimensions, safetyNote }`, for example:
   - `stair-A`, `stair-B` (category: Egress), `lift-1/2` (Egress, note: "Lifts recall to the ground floor in a fire, so never use them"), `call-point-1` (Fire safety), `exit-sign-*`, `refuge-area`, `fire-door-*`, `riser-12` (fire origin), `desk-*`, `extinguisher-*`, `sprinkler-*`, `window-wall`, `ceiling`, `floor-slab`.
3. **Three view modes** (segmented control, top-left, keys `1 2 3`):
   - **Orbit (CAD)**: drei `<CameraControls>` with orbit/pan/zoom and damping; `<Grid infiniteGrid fadeDistance={60}/>`; `<GizmoHelper><GizmoViewcube/></GizmoHelper>` for top/front/side snapping.
   - **Walk inside (first person)**: drei `<PointerLockControls>` + WASD/arrow keys move, eye height 1.65 m, simple AABB collision with walls; `Esc` exits. Mobile/touch fallback: drag to look + on-screen arrows.
   - **Plan (2D)**: orthographic top-down camera; ceiling hidden; room labels shown via `<Html>`.
4. **CAD render styles** (toggle group, keys `R W X`):
   - **Rendered**: MeshStandardMaterial, `<Environment preset="city"/>`, `<ContactShadows/>`, SSAO plus a subtle vignette (postprocessing).
   - **Wireframe**: swap to `wireframe: true` with drei `<Edges>` lines in `--signal`.
   - **X-ray**: transparent materials at 0.25 opacity, with egress elements kept opaque and amber.
5. **CAD tools** (right toolbar, glass, lucide icons):
   - **Section cut**: a horizontal clipping plane (`renderer.localClippingEnabled`), with a height slider from 0 to 3.2 m to look inside the room from above.
   - **Explode view**: slider from 0 to 1 that pushes the ceiling up, walls outward and furniture up (lerped).
   - **Layers**: checkboxes by category (Structure, Furniture, Egress, Fire safety, People) toggle visibility.
   - **Measure**: click two points to draw a dimension line with a distance label in metres (raycast).
   - **Reset view** (`F`) and **Screenshot** (`gl.domElement.toDataURL` downloads a PNG).
6. **Inspect any element**: hovering shows a drei `<Outlines>` highlight and the cursor changes to a pointer; clicking selects the element, the camera flies to it (`fitToBox`), and a right-side **Inspector panel** shows name, category, material, dimensions and safety note. A left **Scene tree** lists every element grouped by category; clicking a row selects it.
7. **Route overlay** (only when opened from the Report): draw the user's actual route as a glowing tube (`CatmullRomCurve3` + `TubeGeometry`).
8. **Calm Mode**: `frameloop="demand"`, no damping animation, camera fly is instant, postprocessing off.
9. **Performance**: instanced desks/chairs, `<AdaptiveDpr/>`, `<PerformanceMonitor/>`, `<Bvh>` for fast raycasting, dpr `[1, 1.75]`; `r3f-perf` in dev only.

## Check When Done
- You can orbit, walk inside, and switch to plan view, and all three work by keyboard.
- Every listed element can be selected and shows Inspector data.
- Section cut, explode, layers, measure, wireframe and X-ray all work.
- The viewer cannot be opened during an active run.
- Holds 55+ fps at 1440×900 on a laptop; `npm run build` passes with `output: "export"`.
