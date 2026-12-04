import { Html, Outlines } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import { CatmullRomCurve3, InstancedMesh, Object3D, Vector3 } from "three";
import { FireFloor12 } from "./fire-floor-12";

export type BuildingItem = { id: string; label: string; occupants: number; status: string; notes: string };
export const BUILDING_ITEMS: BuildingItem[] = Array.from({ length: 18 }, (_, index) => {
  const level = index + 1;
  return { id: `floor-${String(level).padStart(2, "0")}`, label: `Floor ${level}`, occupants: level === 14 ? 38 : level === 12 ? 24 : 30 + (level * 7) % 19, status: level === 12 ? "Fire origin · electrical riser · 16:44" : level === 14 ? "Your floor · office level" : "Office level", notes: level === 12 ? "The simulated fire begins in the electrical riser." : level === 14 ? "Your desk is on this floor. Stair B is the nearest clear route." : "Office space and protected stair access." };
});
export const SHAFTS: BuildingItem[] = [
  { id: "stair-core-A", label: "Stairwell A", occupants: 0, status: "Protected stair core", notes: "Check the door and conditions before entering." },
  { id: "stair-core-B", label: "Stairwell B", occupants: 0, status: "Protected stair core", notes: "Use a clear stairwell and follow posted exit signs." },
  { id: "lift-shaft", label: "Lift shafts", occupants: 0, status: "Passenger lifts", notes: "Lifts recall to ground in a fire. Use a protected stair." },
  { id: "riser-shaft", label: "Electrical riser", occupants: 0, status: "Service riser · Floor 12 origin", notes: "The simulated fire origin is inside this service riser on Floor 12." },
  { id: "refuge-floor-14", label: "Refuge · Floor 14", occupants: 1, status: "Assisted evacuation point", notes: "A protected waiting area where responders can locate people needing assistance." },
];

function Exterior() {
  const windows = useRef<InstancedMesh>(null);
  const city = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const temp = new Object3D(); let index = 0;
    for (let floor = 0; floor < 18; floor++) for (let column = 0; column < 8; column++) {
      temp.position.set((column - 3.5) * 0.72, 1.7 + floor * 3.4, 4.34); temp.scale.set(0.49, 1.15, 0.04); temp.updateMatrix(); windows.current?.setMatrixAt(index++, temp.matrix);
    }
    if (windows.current) windows.current.instanceMatrix.needsUpdate = true;
    for (let block = 0; block < 48; block++) {
      const angle = block * 2.399; const radius = 18 + (block % 6) * 4;
      const height = 3 + (block * 13 % 17);
      temp.position.set(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius); temp.scale.set(3 + block % 3, height, 3 + block % 4); temp.updateMatrix(); city.current?.setMatrixAt(block, temp.matrix);
    }
    if (city.current) city.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <>
    <instancedMesh ref={windows} args={[undefined, undefined, 144]}><planeGeometry args={[1, 1]} /><meshStandardMaterial color="#d89a59" emissive="#f2a65a" emissiveIntensity={0.48} roughness={0.55} /></instancedMesh>
    <instancedMesh ref={city} args={[undefined, undefined, 48]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#343b3e" roughness={0.92} /></instancedMesh>
  </>;
}

export function TowerModel({ selected, hovered, onSelect, onHover, floorsVisible, egress, smoke, fire, calm, exploded, myRoute }: { selected: string | null; hovered: string | null; onSelect: (item: BuildingItem) => void; onHover: (id: string | null) => void; floorsVisible: boolean; egress: boolean; smoke: boolean; fire: boolean; calm: boolean; exploded: boolean; myRoute: boolean }) {
  const click = (item: BuildingItem) => (event: { stopPropagation: () => void }) => { event.stopPropagation(); onSelect(item); };
  const floorColor = (level: number) => smoke && level >= 12 && level <= 15 ? ["#ad684c", "#c27a46", "#ba754d", "#9c6d58"][level - 12] : "#39434a";
  return <group>
    <Exterior />
    <mesh position={[0, 30.6, 0]}><boxGeometry args={[7.4, 61.2, 7.4]} /><meshStandardMaterial color="#302e2b" roughness={0.84} /></mesh>
    {SHAFTS.some((shaft) => shaft.id === selected) && <mesh position={[0, 30.6, 0]}><boxGeometry args={[8.8, 61.3, 8.8]} /><meshBasicMaterial color="#8a93a6" transparent opacity={0.16} depthWrite={false} /></mesh>}
    {BUILDING_ITEMS.map((floor, index) => {
      const level = index + 1; const y = 1.7 + index * 3.4 + (exploded && index > Number(selected?.slice(-2)) - 1 ? 2.4 : 0); const active = selected === floor.id || hovered === floor.id;
      return <group key={floor.id} name={floor.id} userData={floor} position={[0, y, 0]} visible={floorsVisible} onClick={click(floor)} onPointerOver={(event) => { event.stopPropagation(); onHover(floor.id); document.body.style.cursor = "pointer"; }} onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}>
        <mesh><boxGeometry args={[8.6, 0.18, 8.6]} /><meshStandardMaterial color={active ? "#f2a65a" : floorColor(level)} emissive={level === 12 && smoke ? "#743724" : "#101619"} emissiveIntensity={level === 12 && smoke ? 0.55 : 0.15} transparent opacity={0.88} roughness={0.5} />{active && <Outlines color="#f2a65a" thickness={1.7} />}</mesh>
        <mesh position={[0, 1.55, 3.85]}><boxGeometry args={[8.55, 3.0, 0.12]} /><meshPhysicalMaterial color="#73848b" roughness={0.1} metalness={0.18} transmission={0} transparent opacity={0.32} /></mesh>
        {level === 12 && fire && <FireFloor12 calm={calm} />}
        {level === 14 && <mesh position={[1.8, 0.42, 0]}><boxGeometry args={[1.1, 0.65, 1.1]} /><meshStandardMaterial color="#6b9b89" emissive="#6b9b89" emissiveIntensity={0.22} /></mesh>}
        {active && <Html position={[0, 1.8, 4.35]} center distanceFactor={18}><span className="building-tooltip">{floor.label} · {floor.occupants} occupants</span></Html>}
        {level % 3 === 0 && <Html position={[-4.65, 1.4, 0]} distanceFactor={26}><span className="building-level-label">{String(level).padStart(2, "0")}</span></Html>}
      </group>;
    })}
    {/* Core and legible clickable service volumes */}
    <mesh position={[0, 30.5, -1]}><boxGeometry args={[2.2, 61, 2.2]} /><meshStandardMaterial color="#55534e" roughness={0.96} /></mesh>
    {SHAFTS.map((shaft, index) => {
      const x = index === 0 ? -2.1 : index === 1 ? 2.1 : index === 2 ? 0 : index === 3 ? -1.1 : 1.1;
      const z = index === 4 ? 1.7 : -1.1;
      const active = selected === shaft.id || hovered === shaft.id;
      return <group key={shaft.id} name={shaft.id} userData={shaft} position={[x, index === 4 ? 47.6 : 30.5, z]} onClick={click(shaft)} onPointerOver={(event) => { event.stopPropagation(); onHover(shaft.id); document.body.style.cursor = "pointer"; }} onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}>
        <mesh><boxGeometry args={[index === 4 ? 1.2 : 0.72, index === 4 ? 1.2 : 60.8, index === 4 ? 0.85 : 0.72]} /><meshStandardMaterial color={active ? "#f2a65a" : egress && index < 2 ? "#3ddc97" : "#bd9465"} emissive={egress && index < 2 ? "#3ddc97" : active ? "#f2a65a" : "#000000"} emissiveIntensity={egress ? 0.38 : active ? 0.22 : 0} transparent opacity={active ? 0.9 : 0.76} /></mesh>
        {active && <Outlines color="#f2a65a" thickness={2} />}
        {active && <Html position={[0, 2.5, 0]} center distanceFactor={28}><span className="building-tooltip">{shaft.label}</span></Html>}
      </group>;
    })}
    <mesh position={[0, 62, 0]}><boxGeometry args={[9.2, 1.4, 9.2]} /><meshStandardMaterial color="#33312e" /></mesh>
    <mesh position={[0, 0.1, 0]}><boxGeometry args={[20, 0.2, 20]} /><meshStandardMaterial color="#4a4740" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[13, 0.015, 8]}><planeGeometry args={[10, 7]} /><meshStandardMaterial color="#75806b" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[13, 0.03, 8]}><ringGeometry args={[1.0, 1.16, 32]} /><meshBasicMaterial color="#f2a65a" /></mesh>
    {egress && <group><mesh position={[1.8, 1.2, -1.1]}><boxGeometry args={[0.08, 2, 0.08]} /><meshBasicMaterial color="#3ddc97" /></mesh><mesh position={[4.5, 0.08, 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7, 0.12]} /><meshBasicMaterial color="#3ddc97" /></mesh></group>}
    {myRoute && <mesh><tubeGeometry args={[new CatmullRomCurve3([new Vector3(0, 48, 0), new Vector3(2.1, 48, -1.1), new Vector3(2.1, 30, -1.1), new Vector3(2.1, 3, -1.1), new Vector3(7, 0.25, 4), new Vector3(13, 0.2, 8)]), 80, 0.14, 8, false]} /><meshBasicMaterial color="#f2a65a" /></mesh>}
  </group>;
}
