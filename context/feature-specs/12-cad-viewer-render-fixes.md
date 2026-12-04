Read `context/AGENTS.md`, `context/ui-context.md` and `context/feature-specs/09-cad-room-viewer.md`. Use the `r3f-best-practices`, `three-best-practices` and `frontend-design` skills.

We're fixing the CAD Room Viewer (spec 09), which currently renders as flat, incomplete grey blocks with broken selection and overlapping UI. Fix ONLY the issues below; do not change scenario logic.

## Observed bugs (from screenshot)
| # | Bug | Cause (likely) |
|---|---|---|
| B1 | Selecting "Curtain wall" paints the whole mesh solid flat orange | Selection mutates the shared material colour instead of overlaying a highlight |
| B2 | The scene looks flat and unlit: no shadows, no depth, everything grey | No environment map, no shadows, no AO, `MeshBasicMaterial` or a weak ambient light only |
| B3 | The room is incomplete: one wall only, no ceiling, doors float as loose slabs, desks are flat plates | Geometry missing; doors not set in walls |
| B4 | Wrong proportions: the curtain wall (5.2 m) is taller than the ceiling (3.2 m); desks tiny | No shared unit/dimension constants |
| B5 | The amber grid is too bright and competes with the model | Grid colours/fade not tuned |
| B6 | The model loads small and off-centre | No fit-to-bounds on load |
| B7 | The right toolbar icons (scissors, ruler, expand) have no labels or tooltips; "F reset" sits inside the layer list | Toolbar not structured |
| B8 | The Inspector panel overlaps the bottom of the tools panel | Absolute positioning with no layout stack |
| B9 | Section slider defaults to max with no visible effect; Explode has no visible effect | Clipping not enabled per material; explode offsets not applied |
| B10 | Lifts, stairs, refuge area and Arjun have no visible identity in 3D | No labels, icons or colour coding |

## Implementation

### 1. Dimensions (fixes B3, B4)
Create `components/scene/dimensions.ts` as the single source  of truth, in metres: `FLOOR_W=24, FLOOR_D=16, CEIL_H=3.2, WALL_T=0.2, DOOR_W=1.0, DOOR_H=2.1, DESK=1.6×0.8×0.75`. All geometry reads these. The curtain wall height = `CEIL_H`.

### 2. A complete room (fixes B3, B10)
- Four perimeter walls: south = glass curtain wall with mullions every 1.5 m (thin boxes) and a city skyline plane outside; north, east and west = solid walls with **door openings cut** (build each wall from segments around the opening) for Stair A, Stair B, the lift lobby and the corridor.
- Doors sit inside openings with a frame, a slight ajar angle and a green EXIT sign (emissive) above the stair doors.
- Ceiling slab with recessed light panels (emissive rectangles), hidden in Plan view and cut by Section.
- Core block: two lift cars behind brushed metal doors (labelled `L1`, `L2`), stair cores showing the first flight of steps (instanced boxes).
- Furniture: desks with legs, monitors (emissive screen), office chairs, a meeting room glass partition, plants, a printer. Use `<Instances>`.
- Fire safety: red call points, extinguishers on brackets, sprinkler heads on the ceiling.
- People: simple capsule figures; Arjun with a wheelchair (torus wheels + seat), Priya at a desk.
- Refuge area: floor decal (striped green) next to Stair B.
- Floating labels via drei `<Html occlude distanceFactor={10}>` for Stair A/B, Lift 1/2, Refuge, Exit, toggled by a "Labels" layer.

### 3. Materials and lighting (fixes B2)
- All meshes use `MeshStandardMaterial` (glass: `MeshPhysicalMaterial`, roughness 0.05, opacity 0.35, transparent, `depthWrite=false`).
- A shared material library `components/scene/materials.ts`: concrete `#6b6862`, floor carpet `#3a3631`, wall plaster `#d9d3c7`, wood desk `#8a6a4a`, metal `#9aa0a6` (metalness 0.8), egress green `#2fbf71`, fire red `#d64045`, amber accent `#F2A65A`.
- Lighting: `<Environment preset="apartment" environmentIntensity={0.6}/>`, a hemisphere light, and one directional key light with `castShadow` (shadow map 2048, tight shadow camera bounds); `<ContactShadows opacity={0.4} blur={2.5}/>` under the slab.
- `<Canvas shadows gl={{ toneMapping: ACESFilmicToneMapping, localClippingEnabled: true }}>`, sRGB output.
- Postprocessing (non-calm): N8AO (or SSAO) at a low intensity, SMAA, a light vignette.

### 4. Selection highlight (fixes B1)
- NEVER mutate a material. Each mesh gets its own material instance (`useMemo(() => base.clone())`) or none is touched at all.
- Hover: drei `<Outlines thickness={2} color="#F2A65A"/>`.
- Selected: `<Outlines>` in amber plus `emissive` set to amber at intensity 0.15 on the cloned material only; reset on deselect.
- Unselected elements in the same category dim to 0.6 opacity only when "Isolate" is on.

### 5. Grid and framing (fixes B5, B6)
- `<Grid infiniteGrid cellSize={1} sectionSize={5} cellColor="#2a2622" sectionColor="#4a3f33" fadeDistance={50} fadeStrength={1.5} position-y={-0.01}/>`.
- On load and on Reset (`F`): `cameraControls.fitToBox(roomBox, true, { paddingTop: 1, paddingBottom: 1, paddingLeft: 3, paddingRight: 3 })` from a 3/4 isometric angle (azimuth 35°, polar 55°).

### 6. Section and Explode that work (fixes B9)
- Section: one shared `THREE.Plane(new Vector3(0,-1,0), h)` assigned to `clippingPlanes` on every material in the library. Default `h = 2.4 m` (cuts the ceiling so the interior is visible). Render a cap outline line at the cut height.
- Explode: groups by layer get offsets × factor (ceiling y +3, walls outward 2 m along their normal, furniture y +0.8, people y +1.2), lerped with `maath/easing.damp3` (instant in Calm Mode).

### 7. UI layout (fixes B7, B8)
- The right side becomes ONE flex column (`fixed right-4 top-24 bottom-4 flex flex-col gap-3 w-[300px]`): **Tools card** → **Layers card** → **Inspector card** (scrollable, `flex-1 min-h-0 overflow-auto`). Nothing absolutely positioned on top of another panel.
- Tools card: labelled icon buttons in a row with shadcn `Tooltip`s: Section (scissors), Explode (expand), Measure (ruler), Labels (tag), Isolate (focus), Screenshot (camera), Reset view (crosshair, shortcut `F`). Each slider sits under its tool and only shows when that tool is active.
- Layers card: checkboxes only (Structure, Furniture, Egress, Fire safety, People, Labels), each with a colour chip matching its 3D colour.
- Left Scene Tree: all groups expanded by default; the selected row shows the amber accent; hovering a row outlines the 3D element.
- Bottom hint bar stays; add the "TRAINING SIMULATION" banner at the top if it's missing.
- At 1280×720 the panels must not overlap the 3D model's centre; collapse the Scene Tree to an icon rail below 1366 px wide.

### 8. Calm Mode
Static outlines, no damping, no explode lerp, no postprocessing, `frameloop="demand"` with `invalidate()` on state changes.

## Check When Done
- Selecting any element shows an outline + a soft glow; its original colour is unchanged after deselecting (B1).
- The room has 4 walls, a ceiling, doors in openings, furnished desks, lifts, stairs, people and a refuge decal at correct scale (B3, B4, B10).
- Visible soft shadows and depth; no flat grey look (B2).
- Subtle grid; the model is centred and fills about 70% of the view on load and on `F` (B5, B6).
- Section at the default 2.4 m reveals the interior; Explode visibly separates layers (B9).
- Every tool has a label/tooltip; no panel overlaps another at 1280×720 or 1920×1080 (B7, B8).
- Holds 55+ fps; `npm run build` passes.
