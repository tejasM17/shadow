import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Bvh, CameraControls, GizmoHelper, GizmoViewcube, PerformanceMonitor, Sky } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { ArrowLeft, Building2, Flame, LocateFixed, Minus, Plus, Route, Wind, X } from "lucide-react";
import type { CameraControls as CameraControlsImpl } from "@react-three/drei";
import { useA11yStore } from "../../store/a11y-store";
import { BUILDING_ITEMS, SHAFTS, TowerModel, type BuildingItem } from "./tower-model";

type Preset = "Street" | "Aerial" | "Floor 14" | "Fire origin (12)";

function BuildingCanvas({ calm, selected, hovered, floors, egress, smoke, fire, exploded, myRoute, onSelect, onHover, preset, cameraRef }: { calm: boolean; selected: string | null; hovered: string | null; floors: boolean; egress: boolean; smoke: boolean; fire: boolean; exploded: boolean; myRoute: boolean; onSelect: (item: BuildingItem) => void; onHover: (id: string | null) => void; preset: Preset; cameraRef: React.RefObject<CameraControlsImpl | null> }) {
  const [dpr, setDpr] = useState(1.5);
  useEffect(() => {
    const controls = cameraRef.current;
    if (!controls) return;
    const target = preset === "Street" ? [0, 22, 34] : preset === "Aerial" ? [34, 53, 45] : preset === "Floor 14" ? [16, 49, 23] : [15, 42, 21];
    const aim = preset === "Street" ? [0, 25, 0] : preset === "Aerial" ? [0, 28, 0] : preset === "Fire origin (12)" ? [0, 41, 0] : [0, 48, 0];
    void controls.setLookAt(target[0], target[1], target[2], aim[0], aim[1], aim[2], !calm);
  }, [preset, calm, cameraRef]);
  return <Canvas frameloop={calm ? "demand" : "always"} dpr={[1, dpr]} camera={{ position: [0, 22, 34], fov: 38, near: 0.1, far: 260 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
    <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)}><AdaptiveDpr pixelated />
      <color attach="background" args={["#171a1b"]} /><ambientLight intensity={1.4} /><directionalLight position={[20, 55, 25]} intensity={2.1} />
      <Suspense fallback={null}><Sky distance={450000} sunPosition={[30, 4, 12]} inclination={0.52} azimuth={0.22} />
        <Bvh><TowerModel selected={selected} hovered={hovered} onSelect={onSelect} onHover={onHover} floorsVisible={floors} egress={egress} smoke={smoke} fire={fire} calm={calm} exploded={exploded && !calm} myRoute={myRoute} /></Bvh>
      </Suspense>
      {!calm && <EffectComposer><Bloom luminanceThreshold={0.8} intensity={0.72} mipmapBlur /></EffectComposer>}
      <CameraControls ref={cameraRef} makeDefault dollyToCursor minDistance={8} maxDistance={100} minPolarAngle={0.12} maxPolarAngle={Math.PI / 2 - 0.04} smoothTime={calm ? 0 : 0.24} />
      <GizmoHelper alignment="bottom-right" margin={[78, 78]}><GizmoViewcube color="#333a3c" hoverColor="#f2a65a" textColor="#f4efe6" /></GizmoHelper>
    </PerformanceMonitor>
  </Canvas>;
}

export function BuildingExplorer({ source, onClose, onEnterFloor }: { source: "briefing" | "report"; onClose: () => void; onEnterFloor: (floor: number) => void }) {
  const calm = useA11yStore((state) => state.calmMode);
  const camera = useRef<CameraControlsImpl>(null);
  const [selected, setSelected] = useState<BuildingItem | null>(() => source === "report" ? BUILDING_ITEMS[13] : null); const [hovered, setHovered] = useState<string | null>(null);
  const [preset, setPreset] = useState<Preset>(source === "report" ? "Floor 14" : "Street");
  const [floors, setFloors] = useState(true); const [egress, setEgress] = useState(false); const [smoke, setSmoke] = useState(false); const [fire, setFire] = useState(true); const [exploded, setExploded] = useState(false);
  const [myRoute, setMyRoute] = useState(source === "report");
  const items = useMemo(() => [...BUILDING_ITEMS].reverse().concat(SHAFTS), []);
  const select = useCallback((item: BuildingItem) => { setSelected(item); if (item.id.startsWith("floor-")) setPreset(item.id === "floor-12" ? "Fire origin (12)" : item.id === "floor-14" ? "Floor 14" : "Aerial"); }, []);
  const stepBack = useCallback(() => { if (selected) { setSelected(null); setExploded(false); setPreset("Street"); } else onClose(); }, [selected, onClose]);
  useEffect(() => { const key = (event: KeyboardEvent) => { if (event.key === "Escape") stepBack(); if (event.key.toLowerCase() === "f") { setSelected(null); setExploded(false); setPreset("Aerial"); } if (event.key === "+" || event.key === "=") void camera.current?.dolly(1.25, true); if (event.key === "-") void camera.current?.dolly(0.8, true); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [stepBack]);
  const selectedFloor = selected?.id.startsWith("floor-") ?? false;
  return <main className="building-explorer" aria-label="Tower Meridian building explorer">
    <header className="building-explorer__header"><button type="button" onClick={stepBack} aria-label={selected ? "Back one level" : "Close building explorer"}><ArrowLeft size={16} /> {selected ? "Building" : "Back"}</button><div className="building-explorer__identity"><Building2 size={17} /><span>TRAINING SIMULATION</span><small>TOWER MERIDIAN · BUILDING EXPLORER</small></div><button type="button" onClick={onClose} aria-label="Close explorer"><X size={17} /></button></header>
    <nav className="building-explorer__presets" aria-label="Camera views">{(["Street", "Aerial", "Floor 14", "Fire origin (12)"] as const).map((view) => <button type="button" key={view} className={preset === view ? "is-active" : ""} onClick={() => { setPreset(view); if (view === "Floor 14") setSelected(BUILDING_ITEMS[13]); if (view === "Fire origin (12)") setSelected(BUILDING_ITEMS[11]); }}>{view}</button>)}</nav>
    <section className="building-explorer__canvas"><BuildingCanvas calm={calm} selected={selected?.id ?? null} hovered={hovered} floors={floors} egress={egress} smoke={smoke} fire={fire} exploded={exploded} myRoute={myRoute} onSelect={select} onHover={setHovered} preset={preset} cameraRef={camera} /></section>
    <div className="building-explorer__zoom" aria-label="Zoom controls"><button type="button" onClick={() => void camera.current?.dolly(1.2, !calm)} aria-label="Zoom in"><Plus size={17} /></button><button type="button" onClick={() => void camera.current?.dolly(0.83, !calm)} aria-label="Zoom out"><Minus size={17} /></button><button type="button" onClick={() => { setPreset("Aerial"); setSelected(null); }} aria-label="Fit building"><LocateFixed size={16} /> Fit</button></div>
    <aside className="building-explorer__list" aria-label="Building floors and shafts"><div className="building-explorer__list-head">Building contents <span>18 FLOORS</span></div>{items.map((item) => <button type="button" key={item.id} className={selected?.id === item.id ? "is-selected" : ""} onFocus={() => setHovered(item.id)} onBlur={() => setHovered(null)} onClick={() => select(item)}><span>{item.label}</span>{item.id.startsWith("floor-") && <small>{item.occupants} people</small>}</button>)}</aside>
    <aside className="building-explorer__details" aria-live="polite"><p className="building-explorer__eyebrow">{selected ? selected.status : "TOWER MERIDIAN · 18 LEVELS"}</p><h1>{selected?.label ?? "A building, from street to stair."}</h1><p>{selected?.notes ?? "Select a floor or a vertical route to inspect how the building is arranged."}</p>
      {selectedFloor && <><div className="building-explorer__occupants"><strong>{selected?.occupants}</strong><span>occupants on this floor</span></div><button type="button" className="building-explorer__enter" onClick={() => onEnterFloor(Number(selected?.id.slice(-2)))}>Enter floor <span>→</span></button><button type="button" className="building-explorer__explode" onClick={() => setExploded((value) => !value)}>{exploded ? "Close floor separation" : "Separate floors"}</button></>}
      {selected?.id === "floor-12" && <p className="building-explorer__origin"><Flame size={14} /> Simulated fire origin · electrical riser</p>}
      {selected?.id.startsWith("stair-core") && <p className="building-explorer__origin"><Route size={14} /> Protected egress route</p>}
    </aside>
    <div className="building-explorer__overlays" aria-label="Building overlays"><button type="button" className={floors ? "is-active" : ""} aria-pressed={floors} onClick={() => setFloors((value) => !value)}>Floors</button><button type="button" className={egress ? "is-active" : ""} aria-pressed={egress} onClick={() => setEgress((value) => !value)}><Route size={14} /> Egress</button><button type="button" className={smoke ? "is-active" : ""} aria-pressed={smoke} onClick={() => setSmoke((value) => !value)}><Wind size={14} /> Smoke spread</button><button type="button" className={fire ? "is-active" : ""} aria-pressed={fire} onClick={() => setFire((value) => !value)}><Flame size={14} /> Fire</button>{source === "report" && <button type="button" className={myRoute ? "is-active" : ""} aria-pressed={myRoute} onClick={() => setMyRoute((value) => !value)}>My route</button>}</div>
    <footer className="building-explorer__footer"><span>Drag to orbit · right-drag to pan · wheel or pinch to zoom</span><span>{calm ? "Calm Mode · motion paused" : "Tower Meridian · 61.2 m"}</span></footer>
  </main>;
}
