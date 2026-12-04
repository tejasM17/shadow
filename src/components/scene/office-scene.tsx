import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Edges, Grid, Instances, Instance, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { Mesh } from "three";
import { CameraRail, CameraRig } from "./camera-rig";
import { SceneLights } from "./lights";
import { Smoke } from "./smoke";

const DESKS = Array.from({ length: 12 }, (_, index) => ({
  position: [((index % 4) - 1.5) * 2.15, 0, -2.2 + Math.floor(index / 4) * 2.2] as [number, number, number],
}));
const CITY = [0.8, 1.3, 0.6, 1.7, 1.1, 0.75, 1.5, 0.9, 1.2, 0.7, 1.6, 0.8, 1.15, 0.65, 1.45];

function Monitor({ calm }: { calm: boolean }) {
  const screen = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (calm || !screen.current) return;
    // Half-cycle-per-second variation stays below the global flash limit.
    const wave = Math.sin(clock.elapsedTime * Math.PI);
    const intensity = 0.65 + wave * 0.08;
    const material = screen.current.material;
    if (!Array.isArray(material) && "emissiveIntensity" in material) material.emissiveIntensity = intensity;
  });
  return <mesh ref={screen} position={[0.15, 1.04, 0.43]}>
    <boxGeometry args={[0.76, 0.48, 0.035]} />
    <meshStandardMaterial color="#293945" emissive="#e9a65e" emissiveIntensity={0.65} />
  </mesh>;
}

function Office({ calm, danger, rail }: { calm: boolean; danger: number; rail: CameraRail }) {
  return <>
    <color attach="background" args={["#111315"]} />
    <fog attach="fog" args={["#22252a", 10 - danger * 0.018, 23 - danger * 0.035]} />
    <SceneLights danger={danger} />
    <CameraRig calm={calm} rail={rail} />
    {/* Floor, ceiling soffit and walls */}
    <mesh position={[0, -0.12, -1.2]} receiveShadow={false}><boxGeometry args={[12, 0.24, 11]} /><meshStandardMaterial color="#292722" roughness={0.92} /><Edges color="#8ba99f" opacity={0.42} transparent lineWidth={1} /></mesh>
    <Grid position={[0, 0.008, -1.2]} args={[12, 11]} cellSize={1} cellThickness={0.12} cellColor="#82938d" sectionSize={3} sectionThickness={0.32} sectionColor="#bd9465" fadeDistance={14} fadeStrength={1.5} infiniteGrid={false} />
    <mesh position={[0, 5.4, -1.2]}><boxGeometry args={[12, 0.2, 11]} /><meshStandardMaterial color="#242321" /></mesh>
    <mesh position={[0, 2.7, -6.65]}><boxGeometry args={[12, 5.4, 0.18]} /><meshStandardMaterial color="#302d29" roughness={0.8} /><Edges color="#8ba99f" opacity={0.3} transparent lineWidth={1} /></mesh>
    {/* Curtain wall and distant low-poly skyline */}
    <mesh position={[0, 2.9, 4.25]}><boxGeometry args={[11.5, 5.2, 0.12]} /><meshStandardMaterial color="#806a55" transparent opacity={0.12} depthWrite={false} metalness={0.25} roughness={0.4} /></mesh>
    <mesh position={[0, 2.9, 4.15]}><boxGeometry args={[11.1, 4.8, 0.06]} /><meshStandardMaterial color="#4a5155" transparent opacity={0.18} depthWrite={false} metalness={0.25} roughness={0.35} /></mesh>
    {CITY.map((height, index) => <mesh key={index} position={[-6.1 + index * 0.84, -0.03 + height / 2, 5.8]}>
      <boxGeometry args={[0.72, height, 0.28]} /><meshBasicMaterial color={index % 3 === 0 ? "#7b6452" : "#303941"} />
    </mesh>)}
    {[-3.85, -1.4, 1.05, 3.5].map((x) => <mesh key={x} position={[x, 2.8, 4.08]}><boxGeometry args={[0.045, 5, 0.06]} /><meshStandardMaterial color="#b08b64" metalness={0.55} /></mesh>)}
    {/* Twelve repeated workstations share geometry and materials. */}
    <Instances limit={24} range={24}>
      <boxGeometry args={[1.7, 0.13, 0.86]} /><meshStandardMaterial color="#51483d" roughness={0.84} />
      {DESKS.map((desk, index) => <Instance key={`desk-${index}`} position={[desk.position[0], 0.78, desk.position[2]]} />)}
    </Instances>
    <Instances limit={12} range={12}>
      <boxGeometry args={[0.12, 0.68, 0.12]} /><meshStandardMaterial color="#343638" metalness={0.35} />
      {DESKS.flatMap((desk, index) => [-0.68, 0.68].map((offset) => <Instance key={`leg-${index}-${offset}`} position={[desk.position[0] + offset, 0.4, desk.position[2] - 0.3]} />))}
    </Instances>
    <Instances limit={12} range={12}>
      <boxGeometry args={[0.62, 0.1, 0.58]} /><meshStandardMaterial color="#34383a" roughness={0.78} />
      {DESKS.map((desk, index) => <Instance key={`chair-${index}`} position={[desk.position[0], 0.47, desk.position[2] + 0.86]} />)}
    </Instances>
    {/* User workstation */}
    <group position={[0, 0, 1.15]}>
      <mesh position={[0, 0.78, 0]}><boxGeometry args={[1.8, 0.13, 0.9]} /><meshStandardMaterial color="#5b4b3a" /></mesh>
      <mesh position={[0.15, 1.3, 0.33]}><boxGeometry args={[0.07, 0.48, 0.07]} /><meshStandardMaterial color="#25282b" /></mesh>
      <Monitor calm={calm} />
      <mesh position={[0, 0.4, 1]}><boxGeometry args={[0.12, 0.65, 0.12]} /><meshStandardMaterial color="#393b3a" /></mesh>
      <mesh position={[0, 0.76, 1.12]}><boxGeometry args={[0.75, 0.12, 0.12]} /><meshStandardMaterial color="#393b3a" /></mesh>
    </group>
    {/* Corridor doors: exit, lifts, stairwell A and B */}
    {[
      { x: -4.35, color: "#52604d" }, { x: -1.55, color: "#514a42" },
      { x: 1.35, color: "#514a42" }, { x: 4.15, color: "#514a42" },
    ].map(({ x, color }, index) => <group key={x} position={[x, 0, -6.48]}>
      <mesh position={[0, 1.25, 0]}><boxGeometry args={[1.55, 2.5, 0.1]} /><meshStandardMaterial color={color} roughness={0.74} /></mesh>
      <mesh position={[0.53, 1.26, 0.07]}><boxGeometry args={[0.04, 0.12, 0.035]} /><meshStandardMaterial color="#c39761" metalness={0.7} /></mesh>
      {index === 0 && <mesh position={[0, 2.7, 0.08]}><boxGeometry args={[0.68, 0.22, 0.08]} /><meshStandardMaterial color="#4fcb88" emissive="#36a56c" emissiveIntensity={0.5} /></mesh>}
    </group>)}
    {/* Lift seam and paired stairwell markers */}
    <mesh position={[-1.55, 1.25, -6.39]}><boxGeometry args={[0.025, 2.45, 0.025]} /><meshStandardMaterial color="#a69c89" metalness={0.7} /></mesh>
    {[1.35, 4.15].map((x) => <mesh key={x} position={[x, 2.7, -6.38]}><boxGeometry args={[0.72, 0.2, 0.08]} /><meshStandardMaterial color="#9a8d79" emissive="#4b4134" emissiveIntensity={0.15} /></mesh>)}
    {/* Wheelchair placeholder, placed near Arjun's workstation */}
    <group position={[-2.5, 0, -0.4]}>
      <mesh position={[0, 0.48, 0]}><boxGeometry args={[0.38, 0.62, 0.42]} /><meshStandardMaterial color="#66717b" /></mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.035, 6, 16]} /><meshStandardMaterial color="#777d82" /></mesh>
      <mesh position={[0.28, 0.15, -0.27]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.025, 5, 12]} /><meshStandardMaterial color="#777d82" /></mesh>
    </group>
    {/* Plants */}
    {[-5.2, 5.25].map((x) => <group key={x} position={[x, 0, 2.8]}>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.26, 0.34, 0.55, 7]} /><meshStandardMaterial color="#53473a" /></mesh>
      {[0, 1, 2, 3].map((leaf) => <mesh key={leaf} position={[Math.cos(leaf * 1.57) * 0.16, 0.9 + (leaf % 2) * 0.12, Math.sin(leaf * 1.57) * 0.16]} rotation={[0.25, leaf * 1.57, -0.3]}><coneGeometry args={[0.15, 0.75, 5]} /><meshStandardMaterial color="#4c6250" /></mesh>)}
    </group>)}
    <Smoke calm={calm} danger={danger} />
    {!calm && <EffectComposer multisampling={0}><Vignette eskil={false} offset={0.25} darkness={0.45} /><Noise opacity={0.025} /></EffectComposer>}
  </>;
}

export function OfficeScene({ calm, danger = 0, rail = "desk" }: { calm: boolean; danger?: number; rail?: CameraRail }) {
  const [dpr, setDpr] = useState(1.5);
  return <div className="office-scene" aria-hidden="true">
    <Canvas dpr={[1, dpr]} frameloop={calm ? "demand" : "always"} shadows={false} camera={{ position: [7.2, 5.1, 9.6], fov: 35, near: 0.1, far: 60 }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)}>
        <AdaptiveDpr pixelated />
        <Office calm={calm} danger={danger} rail={rail} />
      </PerformanceMonitor>
    </Canvas>
  </div>;
}
