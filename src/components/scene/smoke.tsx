import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, InstancedMesh, Object3D } from "three";

const COUNT = 48;
const dummy = new Object3D();

export function Smoke({ calm, danger }: { calm: boolean; danger: number }) {
  const ref = useRef<InstancedMesh>(null);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 31);
      gradient.addColorStop(0, "rgba(220,225,230,0.8)");
      gradient.addColorStop(0.45, "rgba(205,213,222,0.3)");
      gradient.addColorStop(1, "rgba(180,190,205,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);
    }
    return new CanvasTexture(canvas);
  }, []);
  const particles = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({
    x: ((i * 37) % 97) / 13 - 3.7,
    z: -2.6 + ((i * 19) % 53) / 18,
    phase: i * 0.71,
    size: 0.19 + (i % 4) * 0.045,
  })), []);
  useFrame(({ clock }, delta) => {
    if (calm || !ref.current) return;
    const time = clock.elapsedTime;
    const height = 3.4 - Math.min(1, Math.max(0, danger / 100)) * 1.45;
    particles.forEach((particle, index) => {
      dummy.position.set(particle.x + Math.sin(time * 0.12 + particle.phase) * 0.08, height + Math.sin(time * 0.18 + particle.phase) * 0.13, particle.z);
      dummy.rotation.set(0, 0, Math.sin(time * 0.1 + particle.phase) * 0.08);
      dummy.scale.set(particle.size, particle.size * 0.55, 1);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(index, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = delta > 0;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, COUNT]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={texture} color="#a5aeb9" transparent opacity={0.18 + Math.min(1, danger / 100) * 0.1} depthWrite={false} />
  </instancedMesh>;
}
