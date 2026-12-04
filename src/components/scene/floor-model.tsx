import { useMemo } from "react";
import { Edges, Outlines } from "@react-three/drei";
import { Plane, Vector3 } from "three";

export type FloorElement = { id: string; name: string; category: string; material: string; dimensions: string; safetyNote: string };
const desks = Array.from({ length: 12 }, (_, index) => ({ id: `desk-${index + 1}`, name: `Workstation ${String(index + 1).padStart(2, "0")}`, category: "Furniture", material: "Oak laminate, powder-coated steel", dimensions: "1.7 × 0.9 × 0.8 m", safetyNote: "Keep aisles clear during evacuation.", x: ((index % 4) - 1.5) * 2.15, z: -2.2 + Math.floor(index / 4) * 2.2 }));
export const FLOOR_ELEMENTS: FloorElement[] = [
  { id: "floor-slab", name: "Floor slab · Level 14", category: "Structure", material: "Reinforced concrete", dimensions: "12 × 11 × 0.24 m", safetyNote: "Structural floor separates this level from the floor below." },
  { id: "ceiling", name: "Ceiling", category: "Structure", material: "Acoustic mineral tile", dimensions: "12 × 11 × 0.2 m", safetyNote: "Ceiling voids are not evacuation routes." },
  { id: "window-wall", name: "Curtain wall", category: "Structure", material: "Glazed aluminum frame", dimensions: "11.5 × 5.2 m", safetyNote: "Windows are not an evacuation route." },
  { id: "stair-A", name: "Stairwell A", category: "Egress", material: "Concrete, fire-rated steel door", dimensions: "1.4 m clear width", safetyNote: "Check the door and conditions before entering." },
  { id: "stair-B", name: "Stairwell B", category: "Egress", material: "Concrete, fire-rated steel door", dimensions: "1.5 m clear width", safetyNote: "Use a clear stairwell and follow posted exit signs." },
  { id: "lift-1", name: "Lift 1", category: "Egress", material: "Brushed stainless steel", dimensions: "1.8 × 2.1 m", safetyNote: "Lifts recall to the ground floor in a fire, so never use them." },
  { id: "lift-2", name: "Lift 2", category: "Egress", material: "Brushed stainless steel", dimensions: "1.8 × 2.1 m", safetyNote: "Lifts recall to the ground floor in a fire, so never use them." },
  { id: "call-point-1", name: "Manual call point", category: "Fire safety", material: "Enclosed fire alarm unit", dimensions: "0.1 × 0.1 m", safetyNote: "Raise the alarm when you discover a possible fire." },
  { id: "exit-sign-west", name: "West exit sign", category: "Fire safety", material: "Illuminated photoluminescent sign", dimensions: "0.7 × 0.22 m", safetyNote: "Follow marked exits to a place of safety." },
  { id: "exit-sign-east", name: "East exit sign", category: "Fire safety", material: "Illuminated photoluminescent sign", dimensions: "0.7 × 0.22 m", safetyNote: "Follow marked exits to a place of safety." },
  { id: "refuge-area", name: "Refuge area", category: "Egress", material: "Protected concrete landing", dimensions: "1.5 × 1.5 m", safetyNote: "Tell responders the location of anyone waiting here." },
  { id: "fire-door-west", name: "West fire door", category: "Structure", material: "Fire-rated steel", dimensions: "1.55 × 2.5 m", safetyNote: "Keep fire doors closed and never wedge them open." },
  { id: "fire-door-east", name: "East fire door", category: "Structure", material: "Fire-rated steel", dimensions: "1.55 × 2.5 m", safetyNote: "Keep fire doors closed and never wedge them open." },
  { id: "riser-12", name: "Electrical riser · Floor 12", category: "Fire safety", material: "Service enclosure", dimensions: "0.8 × 0.8 m", safetyNote: "The simulated fire origin is on Floor 12." },
  { id: "extinguisher-1", name: "Fire extinguisher", category: "Fire safety", material: "Steel cylinder", dimensions: "0.65 m high", safetyNote: "Only use an extinguisher if trained and you have a safe exit." },
  { id: "sprinkler-1", name: "Sprinkler head", category: "Fire safety", material: "Brass alloy", dimensions: "0.08 m diameter", safetyNote: "The sprinkler system is part of the building protection system." },
  { id: "arjun", name: "Arjun · workstation", category: "People", material: "Office chair, wheelchair", dimensions: "Work area 2.2 × 2.0 m", safetyNote: "Ask what assistance is useful; report refuge locations." },
  ...desks.map(({ id, name }) => ({ id, name, category: "Furniture", material: "Oak laminate, powder-coated steel", dimensions: "1.7 × 0.9 × 0.8 m", safetyNote: "Keep aisles clear during evacuation." })),
];

const GROUPS = [
  { id: "floor-slab", position: [0, -0.12, -1.2] as const, size: [12, 0.24, 11] as const, color: "#292722" },
  { id: "ceiling", position: [0, 3.3, -1.2] as const, size: [12, 0.2, 11] as const, color: "#37332e" },
  { id: "window-wall", position: [0, 2.9, 4.25] as const, size: [11.5, 5.2, 0.12] as const, color: "#806a55" },
  { id: "fire-door-west", position: [-4.35, 1.25, -6.48] as const, size: [1.55, 2.5, 0.1] as const, color: "#52604d" },
  { id: "fire-door-east", position: [4.15, 1.25, -6.48] as const, size: [1.55, 2.5, 0.1] as const, color: "#514a42" },
  { id: "lift-1", position: [-1.55, 1.25, -6.48] as const, size: [1.55, 2.5, 0.1] as const, color: "#55514b" },
  { id: "lift-2", position: [1.35, 1.25, -6.48] as const, size: [1.55, 2.5, 0.1] as const, color: "#55514b" },
  { id: "stair-A", position: [4.15, 2.7, -6.38] as const, size: [0.72, 0.2, 0.08] as const, color: "#bd9465" },
  { id: "stair-B", position: [-4.35, 2.7, -6.38] as const, size: [0.72, 0.2, 0.08] as const, color: "#bd9465" },
  { id: "call-point-1", position: [-5.45, 1.3, -6.35] as const, size: [0.2, 0.28, 0.12] as const, color: "#bd4d3a" },
  { id: "exit-sign-west", position: [-4.35, 2.7, -6.35] as const, size: [0.68, 0.22, 0.08] as const, color: "#4fcb88" },
  { id: "exit-sign-east", position: [4.15, 2.7, -6.35] as const, size: [0.68, 0.22, 0.08] as const, color: "#4fcb88" },
  { id: "riser-12", position: [-5.35, 1.2, -5.7] as const, size: [0.8, 2.4, 0.6] as const, color: "#8b5541" },
  { id: "extinguisher-1", position: [-5.5, 0.48, -3.8] as const, size: [0.25, 0.8, 0.25] as const, color: "#b84b39" },
  { id: "sprinkler-1", position: [0, 3.05, -1.2] as const, size: [0.16, 0.06, 0.16] as const, color: "#bd9465" },
  { id: "refuge-area", position: [5.3, 0.03, -4.8] as const, size: [1.2, 0.06, 1.2] as const, color: "#6b9b89" },
];

export function FloorModel({ selectedId, hoveredId, onHover, onSelect, visibleCategories, renderStyle = "rendered", sectionHeight = 3.2, explode = 0, floor = 14 }: { selectedId?: string | null; hoveredId?: string | null; onHover?: (id: string | null) => void; onSelect?: (id: string) => void; visibleCategories?: string[]; renderStyle?: "rendered" | "wireframe" | "xray"; sectionHeight?: number; explode?: number; floor?: number }) {
  const metadata = useMemo(() => new Map(FLOOR_ELEMENTS.map((item) => [item.id, item.id === "floor-slab" ? { ...item, name: `Floor slab · Level ${floor}` } : item])), [floor]);
  const clippingPlanes = useMemo(() => [new Plane(new Vector3(0, -1, 0), sectionHeight)], [sectionHeight]);
  const visible = (id: string) => visibleCategories === undefined || visibleCategories.includes(metadata.get(id)?.category ?? "");
  return <group>
    {GROUPS.map((item) => {
      const data = metadata.get(item.id)!;
      const xray = renderStyle === "xray" && data.category !== "Egress";
      return <group key={item.id} name={item.id} userData={data} position={[item.position[0] * (1 + explode * 0.06), item.position[1] + (item.id === "ceiling" ? explode * 3 : 0), item.position[2] * (1 + explode * 0.06)]} visible={visible(item.id)} onPointerOver={() => { document.body.style.cursor = "pointer"; onHover?.(item.id); }} onPointerOut={() => { document.body.style.cursor = ""; onHover?.(null); }} onClick={(event) => { event.stopPropagation(); onSelect?.(item.id); }}>
        <mesh position={[0, item.id === "floor-slab" ? 0 : -Math.max(0, 3.2 - sectionHeight), 0]}>
          <boxGeometry args={item.size} />
          <meshStandardMaterial color={selectedId === item.id ? "#f2a65a" : item.color} transparent={xray} opacity={xray ? 0.25 : 1} wireframe={renderStyle === "wireframe"} roughness={0.8} clippingPlanes={clippingPlanes} />
          {(selectedId === item.id || hoveredId === item.id) && <Outlines color="#f2a65a" thickness={2} />}
          {renderStyle === "wireframe" && <Edges color="#3ddc97" />}
        </mesh>
      </group>;
    })}
    {desks.map((desk) => <group key={desk.id} name={desk.id} userData={metadata.get(desk.id)} position={[desk.x * (1 + explode * 0.06), explode * 0.35, desk.z * (1 + explode * 0.06)]} visible={visible(desk.id)} onPointerOver={() => { document.body.style.cursor = "pointer"; onHover?.(desk.id); }} onPointerOut={() => { document.body.style.cursor = ""; onHover?.(null); }} onClick={(event) => { event.stopPropagation(); onSelect?.(desk.id); }}>
      <mesh position={[0, 0.78, 0]}><boxGeometry args={[1.7, 0.13, 0.86]} /><meshStandardMaterial color={selectedId === desk.id ? "#f2a65a" : "#51483d"} wireframe={renderStyle === "wireframe"} /></mesh>
      <mesh position={[0, 0.47, 0.86]}><boxGeometry args={[0.62, 0.1, 0.58]} /><meshStandardMaterial color="#34383a" wireframe={renderStyle === "wireframe"} /></mesh>
    </group>)}
    <group name="arjun" userData={metadata.get("arjun")} position={[-2.5, 0, -0.4]} visible={visible("arjun")} onPointerOver={() => { document.body.style.cursor = "pointer"; onHover?.("arjun"); }} onPointerOut={() => { document.body.style.cursor = ""; onHover?.(null); }} onClick={(event) => { event.stopPropagation(); onSelect?.("arjun"); }}><mesh position={[0, .48, 0]}><boxGeometry args={[.38, .62, .42]} /><meshStandardMaterial color="#66717b" /></mesh><mesh position={[0, .18, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.36, .035, 6, 16]} /><meshStandardMaterial color="#777d82" /></mesh></group>
  </group>;
}
