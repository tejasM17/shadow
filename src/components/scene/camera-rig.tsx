import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";

export type CameraRail = "desk" | "corridor" | "lifts" | "stairs" | "street";
const RAILS: Record<CameraRail, { position: [number, number, number]; target: [number, number, number] }> = {
  desk: { position: [7.2, 5.1, 9.6], target: [0, 1.1, -0.5] },
  corridor: { position: [2.2, 4, 8.5], target: [0, 1.2, -3] },
  lifts: { position: [-5, 4.2, 7], target: [-2.5, 1.3, -2.8] },
  stairs: { position: [5, 4.4, 5], target: [2.6, 1.2, -2.9] },
  street: { position: [0, 5, 10], target: [0, 1, -2] },
};

export function CameraRig({ calm, rail = "desk" }: { calm: boolean; rail?: CameraRail }) {
  const { camera, invalidate } = useThree();
  const goal = RAILS[rail];
  const goalPosition = useMemo(() => new Vector3(...goal.position), [goal]);
  const goalTarget = useMemo(() => new Vector3(...goal.target), [goal]);
  const target = useRef(goalTarget.clone());
  useEffect(() => {
    if (calm) {
      camera.position.set(...goal.position);
      target.current.copy(goalTarget);
      camera.lookAt(target.current);
      invalidate();
    }
  }, [calm, camera, goal, goalTarget, invalidate]);
  useFrame((_, delta) => {
    if (calm) return;
    const alpha = 1 - Math.exp(-delta / 1.6);
    camera.position.lerp(goalPosition, alpha);
    target.current.lerp(goalTarget, alpha);
    camera.lookAt(target.current);
  });
  return null;
}
