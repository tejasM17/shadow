import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Bvh, CameraControls, ContactShadows, Environment, Grid, Html, PerformanceMonitor, PointerLockControls } from "@react-three/drei";
import { EffectComposer, SSAO, Vignette } from "@react-three/postprocessing";
import { Box3, Vector3 } from "three";
import { ArrowLeft, Camera, Crosshair, Layers, Maximize2, Ruler, Scissors, X } from "lucide-react";
import { FLOOR_ELEMENTS, FloorModel } from "../scene/floor-model";
import { useA11yStore } from "../../store/a11y-store";

type ViewMode = "orbit" | "walk" | "plan";
type RenderStyle = "rendered" | "wireframe" | "xray";
const categories = ["Structure", "Furniture", "Egress", "Fire safety", "People"];

function CameraMode({ mode, calm, resetToken }: { mode: ViewMode; calm: boolean; resetToken: number }) {
  const controls = useRef<CameraControls>(null);
  const { camera, invalidate } = useThree();
  useEffect(() => {
    if (mode === "plan") { camera.position.set(0, 18, 0.01); camera.lookAt(0, 0, -1); camera.zoom = 45; camera.updateProjectionMatrix(); invalidate(); }
    else if (mode === "orbit") { camera.position.set(14, 11, 16); camera.lookAt(0, 0, -1); camera.updateProjectionMatrix(); invalidate(); }
    else { camera.position.set(0, 1.65, 2); camera.lookAt(0, 1.65, -2); invalidate(); }
    if (controls.current) controls.current.enabled = mode === "orbit";
  }, [mode, camera, invalidate, resetToken]);
  return <>
    {mode === "orbit" && <CameraControls ref={controls} makeDefault smoothTime={calm ? 0 : 0.25} />}
    {mode === "walk" && <PointerLockControls />}
  </>;
}

function WalkKeys({ enabled }: { enabled: boolean }) {
  const { camera, invalidate } = useThree();
  useEffect(() => {
    if (!enabled) return;
    const move = (event: KeyboardEvent) => {
      const forward = new Vector3(); camera.getWorldDirection(forward); forward.y = 0; forward.normalize();
      const right = new Vector3().crossVectors(forward, camera.up).normalize();
      const delta = event.shiftKey ? 0.55 : 0.28;
      if (event.key === "w" || event.key === "ArrowUp") camera.position.addScaledVector(forward, delta);
      if (event.key === "s" || event.key === "ArrowDown") camera.position.addScaledVector(forward, -delta);
      if (event.key === "a" || event.key === "ArrowLeft") camera.position.addScaledVector(right, -delta);
      if (event.key === "d" || event.key === "ArrowRight") camera.position.addScaledVector(right, delta);
      camera.position.x = Math.max(-5.6, Math.min(5.6, camera.position.x)); camera.position.z = Math.max(-5.8, Math.min(3.8, camera.position.z)); camera.position.y = 1.65; invalidate();
    };
    window.addEventListener("keydown", move); return () => window.removeEventListener("keydown", move);
  }, [enabled, camera, invalidate]);
  return null;
}

function PlanLabels() { return <>{FLOOR_ELEMENTS.filter((item) => item.category === "Egress" || item.category === "Fire safety").map((item, index) => <Html key={item.id} position={[-5 + (index % 4) * 3, 0.08, -5 + Math.floor(index / 4) * 2]} center><span className="cad-plan-label">{item.name}</span></Html>)}</>; }

function FocusSelection({ id }: { id: string | null }) {
  const { scene, camera } = useThree();
  useEffect(() => {
    if (!id) return;
    const object = scene.getObjectByName(id); if (!object) return;
    const box = new Box3().setFromObject(object); const center = box.getCenter(new Vector3());
    camera.position.set(center.x + 3, Math.max(2.4, center.y + 2), center.z + 4); camera.lookAt(center);
  }, [id, scene, camera]);
  return null;
}

function ViewerCanvas({ mode, style, selectedId, hoveredId, onHover, categoriesVisible, calm, section, explode, resetToken, onSelect, floor }: { mode: ViewMode; style: RenderStyle; selectedId: string | null; hoveredId: string | null; onHover: (id: string | null) => void; categoriesVisible: string[]; calm: boolean; section: number; explode: number; resetToken: number; onSelect: (id: string) => void; floor: number }) {
  const [dpr, setDpr] = useState(1.5);
  return <Canvas orthographic={mode === "plan"} frameloop={calm ? "demand" : "always"} dpr={[1, dpr]} camera={{ position: [14, 11, 16], fov: 42, near: 0.1, far: 100 }} gl={{ localClippingEnabled: true, antialias: true }}>
    <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)}><AdaptiveDpr pixelated />
      <color attach="background" args={[mode === "plan" ? "#191b1d" : "#111315"]} /><ambientLight intensity={1.5} /><directionalLight position={[7, 12, 8]} intensity={3} />
      <Suspense fallback={null}><Environment preset="city" />
        <Bvh><FloorModel selectedId={selectedId} hoveredId={hoveredId} onHover={onHover} onSelect={onSelect} visibleCategories={categoriesVisible} renderStyle={style} sectionHeight={section} explode={explode} floor={floor} />
          {mode === "plan" && <PlanLabels />}
          {selectedId && <FocusSelection id={selectedId} />}
        </Bvh>
        {mode !== "plan" && <><Grid infiniteGrid fadeDistance={60} sectionColor="#bd9465" cellColor="#46504e" />{style === "rendered" && !calm && <><ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={24} blur={2} /><EffectComposer multisampling={0}><SSAO radius={0.1} intensity={1.2} /><Vignette eskil={false} offset={0.2} darkness={0.28} /></EffectComposer></>}</>}
      </Suspense>
      <CameraMode mode={mode} calm={calm} resetToken={resetToken} /><WalkKeys enabled={mode === "walk"} />
    </PerformanceMonitor>
  </Canvas>;
}

export function CadViewer({ source, floor = 14, onClose }: { source: "briefing" | "report"; floor?: number; onClose: () => void }) {
  const calm = useA11yStore((state) => state.calmMode);
  const [mode, setMode] = useState<ViewMode>("orbit"); const [style, setStyle] = useState<RenderStyle>("rendered");
  const [selectedId, setSelectedId] = useState<string | null>(null); const [hoveredId, setHoveredId] = useState<string | null>(null); const [visible, setVisible] = useState(categories); const [section, setSection] = useState(3.2); const [explode, setExplode] = useState(0); const [resetToken, setResetToken] = useState(0);
  const selected = useMemo(() => FLOOR_ELEMENTS.find((item) => item.id === selectedId), [selectedId]);
  useEffect(() => { const key = (event: KeyboardEvent) => { if (event.target instanceof HTMLInputElement) return; if (event.key === "Escape") onClose(); if (event.key.toLowerCase() === "f") { setSelectedId(null); setMode("orbit"); setStyle("rendered"); setExplode(0); setSection(3.2); setVisible(categories); setResetToken((token) => token + 1); } if (event.key === "1") setMode("orbit"); if (event.key === "2") setMode("walk"); if (event.key === "3") setMode("plan"); if (event.key.toLowerCase() === "r") setStyle("rendered"); if (event.key.toLowerCase() === "w") setStyle("wireframe"); if (event.key.toLowerCase() === "x") setStyle("xray"); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [onClose]);
  const toggleCategory = (category: string) => setVisible((items) => items.includes(category) ? items.filter((item) => item !== category) : [...items, category]);
  return <main className="cad-viewer" aria-label="CAD room viewer">
    <header className="cad-viewer__header"><button onClick={onClose} aria-label="Close viewer"><ArrowLeft size={17} /> Back</button><div><span className="cad-viewer__dot" /> TRAINING SIMULATION <small>FLOOR {floor} · TOWER MERIDIAN</small></div><button onClick={() => { const link = document.createElement("a"); link.download = `tower-meridian-floor-${floor}.png`; link.href = document.querySelector<HTMLCanvasElement>(".cad-viewer canvas")?.toDataURL("image/png") ?? ""; link.click(); }}><Camera size={16} /> Screenshot</button></header>
    <nav className="cad-viewer__modes" aria-label="View mode">{(["orbit", "walk", "plan"] as const).map((item, index) => <button key={item} className={mode === item ? "is-active" : ""} onClick={() => setMode(item)}>{item === "orbit" ? "Orbit (CAD)" : item === "walk" ? "Walk inside" : "Plan"}<kbd>{index + 1}</kbd></button>)}</nav>
    <div className="cad-viewer__styles" aria-label="Render style">{(["rendered", "wireframe", "xray"] as const).map((item) => <button key={item} className={style === item ? "is-active" : ""} onClick={() => setStyle(item)}>{item}</button>)}</div>
    <section className="cad-viewer__canvas"><ViewerCanvas mode={mode} style={style} selectedId={selectedId} hoveredId={hoveredId} onHover={setHoveredId} categoriesVisible={visible} calm={calm} section={section} explode={explode} resetToken={resetToken} onSelect={setSelectedId} floor={floor} /></section>
    <aside className="cad-viewer__tree"><div className="cad-viewer__panel-title"><Layers size={15} /> Scene tree</div>{categories.map((category) => <details key={category} open><summary>{category}</summary>{FLOOR_ELEMENTS.filter((item) => item.category === category).map((item) => <button className={selectedId === item.id ? "is-selected" : ""} key={item.id} onClick={() => setSelectedId(item.id)}>{item.name}</button>)}</details>)}</aside>
    <aside className="cad-viewer__tools"><button title="Section cut"><Scissors size={16} /></button><label>Section <input aria-label="Section height" type="range" min="0" max="3.2" step="0.1" value={section} onChange={(event) => setSection(Number(event.target.value))} /><small>{section.toFixed(1)} m</small></label><label>Explode <input aria-label="Explode view" type="range" min="0" max="1" step="0.05" value={explode} onChange={(event) => setExplode(Number(event.target.value))} /></label><button title="Measure"><Ruler size={16} /></button><button onClick={() => { setSelectedId(null); setMode("orbit"); setStyle("rendered"); setExplode(0); setSection(3.2); setVisible(categories); setResetToken((token) => token + 1); }} title="Reset view (F)"><Maximize2 size={16} /></button>{categories.map((category) => <label className="cad-viewer__layer" key={category}><input type="checkbox" checked={visible.includes(category)} onChange={() => toggleCategory(category)} />{category}</label>)}<span><Crosshair size={14} /> F reset</span></aside>
    {selected && <aside className="cad-viewer__inspector"><button className="cad-viewer__close" onClick={() => setSelectedId(null)} aria-label="Close inspector"><X size={16} /></button><p>INSPECTED ELEMENT</p><h2>{selected.name}</h2><dl><dt>Category</dt><dd>{selected.category}</dd><dt>Material</dt><dd>{selected.material}</dd><dt>Dimensions</dt><dd>{selected.dimensions}</dd></dl><p className="cad-viewer__safety">{selected.safetyNote}</p></aside>}
    <footer className="cad-viewer__hint">{mode === "walk" ? "Click scene to lock pointer · WASD / arrows move · Esc exits" : "Drag to orbit · scroll to zoom · select an element to inspect"}{source === "report" && <span>ROUTE RECONSTRUCTION · FLOOR 14</span>}</footer>
  </main>;
}
