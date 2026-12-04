import { useMemo } from "react";
import { Color } from "three";

export function SceneLights({ danger }: { danger: number }) {
  const color = useMemo(() => new Color("#f2a65a").lerp(new Color("#596577"), Math.min(1, Math.max(0, danger / 100))).getStyle(), [danger]);
  const intensity = 2.2 - Math.min(1, Math.max(0, danger / 100)) * 0.9;
  return <>
    <hemisphereLight args={["#d8d3c7", "#181614", 1.15]} />
    <directionalLight color={color} intensity={intensity} position={[-4, 8, 5]} />
    <pointLight color="#f2a65a" intensity={0.65} distance={9} position={[0, 3.4, -1]} />
  </>;
}
