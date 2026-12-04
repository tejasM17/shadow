"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, DataTexture, Group, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, PointLight, RGBAFormat, ShaderMaterial, type Points } from "three";

const flameVertex = `varying vec2 vUv; void main(){ vUv=uv; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0); gl_Position=projectionMatrix*viewMatrix*w; }`;
const flameFragment = `
uniform float uTime; varying vec2 vUv;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.0,a=0.56;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=0.5;}return v;}
void main(){float y=vUv.y;float f=fbm(vec3(vUv.x*3.4,y*3.0-uTime*0.62,uTime*0.18));float side=abs(vUv.x-0.5);float width=0.56+(f-0.5)*0.48;float mask=(1.0-smoothstep(width-0.24,width,side))*(1.0-smoothstep(0.58,1.0,y))*smoothstep(0.0,0.12,y);vec3 c=mix(vec3(0.894,0.341,0.180),vec3(0.949,0.651,0.353),smoothstep(0.22,0.66,y));float core=(1.0-smoothstep(0.0,0.34,side))*smoothstep(0.08,0.72,y);c=mix(c,vec3(1.0,0.953,0.690),core*0.86);gl_FragColor=vec4(c,mask*(0.88+f*0.12));}`;
const smokeVertex = `attribute float aAlpha; varying vec2 vUv; varying float vAlpha; void main(){vUv=uv;vAlpha=aAlpha;vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.0);gl_Position=projectionMatrix*w;}`;
const smokeFragment = `uniform sampler2D uSprite; varying vec2 vUv; varying float vAlpha; void main(){float a=texture2D(uSprite,vUv).a*vAlpha*0.35;gl_FragColor=vec4(vec3(0.169),a);}`;
type Particle = { phase: number; x: number; z: number; speed: number; size: number; drift: number };

function radialTexture() {
  const size = 64, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot((x / (size - 1)) * 2 - 1, (y / (size - 1)) * 2 - 1), i = (y * size + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = Math.round(Math.max(0, 1 - d) ** 2 * 255);
  }
  const texture = new DataTexture(data, size, size, RGBAFormat); texture.needsUpdate = true; return texture;
}

export function FireFloor12({ calm }: { calm: boolean }) {
  const flames = useRef<InstancedMesh>(null), smoke = useRef<InstancedMesh>(null), windows = useRef<InstancedMesh>(null), light = useRef<PointLight>(null), embers = useRef<Points>(null);
  const flameGroup = useRef<Group>(null), elapsed = useRef(0), dummy = useMemo(() => new Object3D(), []);
  const particles = useMemo<Particle[]>(() => Array.from({ length: 72 }, (_, i) => ({ phase: (i * 0.61803398875) % 1, x: ((i * 37) % 17 - 8) * 0.11, z: ((i * 19) % 13 - 6) * 0.07, speed: 0.045 + (i % 7) * 0.008, size: 0.42 + (i % 9) * 0.07, drift: ((i % 5) - 2) * 0.045 })), []);
  const texture = useMemo(radialTexture, []);
  const flameMaterial = useMemo(() => new ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: flameVertex, fragmentShader: flameFragment, transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2 }), []);
  const smokeMaterial = useMemo(() => new ShaderMaterial({ uniforms: { uSprite: { value: texture } }, vertexShader: smokeVertex, fragmentShader: smokeFragment, transparent: true, depthWrite: false }), [texture]);
  const windowMaterial = useMemo(() => new MeshStandardMaterial({ color: "#3b2620", emissive: "#E4572E", emissiveIntensity: 1.8, roughness: 0.35 }), []);

  useLayoutEffect(() => {
    const orient = new Object3D();
    for (let i = 0; i < 7; i++) { orient.position.set(0, 0, (i % 2) * 0.025); orient.rotation.set(0, i * Math.PI / 7, 0); orient.updateMatrix(); flames.current?.setMatrixAt(i, orient.matrix); }
    for (let i = 0; i < 3; i++) { orient.position.set((i - 1) * 0.62, 0, 0); orient.rotation.set(0, 0, 0); orient.updateMatrix(); windows.current?.setMatrixAt(i, orient.matrix); }
    particles.forEach((p, i) => { orient.position.set(p.x, 0.2 + p.phase * 11, p.z); orient.scale.setScalar(p.size); orient.updateMatrix(); smoke.current?.setMatrixAt(i, orient.matrix); });
    flames.current && (flames.current.instanceMatrix.needsUpdate = true); windows.current && (windows.current.instanceMatrix.needsUpdate = true); smoke.current && (smoke.current.instanceMatrix.needsUpdate = true);
    if (embers.current) { const a = embers.current.geometry.attributes.position as BufferAttribute; for (let i = 0; i < a.count; i++) a.setXYZ(i, -1.1 + Math.sin(i * 7) * 0.2, 0.15 + i / a.count * 3.6, -1.1 + Math.cos(i * 11) * 0.16); a.needsUpdate = true; }
  }, [particles]);

  useEffect(() => () => { texture.dispose(); flameMaterial.dispose(); smokeMaterial.dispose(); windowMaterial.dispose(); }, [texture, flameMaterial, smokeMaterial, windowMaterial]);

  useFrame((_, delta) => {
    if (calm) return;
    elapsed.current += Math.min(delta, 0.05); const t = elapsed.current;
    flameMaterial.uniforms.uTime.value = t;
    const flicker = 0.5 + 0.5 * Math.sin(t * 0.72 + Math.sin(t * 0.31) * 0.8);
    if (light.current) light.current.intensity = 1.5 + flicker;
    windowMaterial.emissiveIntensity = 1.5 + flicker;
    particles.forEach((p, i) => {
      const phase = (p.phase + t * p.speed) % 1, inside = phase < 0.31;
      const height = inside ? phase / 0.31 * 1.35 : 1.35 + (phase - 0.31) / 0.69 * 11;
      dummy.position.set(p.x + (inside ? 0 : (phase - 0.31) * 0.9), height, p.z + (inside ? 0 : (phase - 0.31) * p.drift * 3.6));
      dummy.scale.setScalar(p.size * (0.75 + phase)); dummy.updateMatrix(); smoke.current?.setMatrixAt(i, dummy.matrix);
      const alpha = smoke.current?.geometry.getAttribute("aAlpha") as InstancedBufferAttribute | undefined;
      alpha?.setX(i, inside ? 0.52 : (1 - (phase - 0.31) / 0.69) * 0.8);
    });
    if (smoke.current) { smoke.current.instanceMatrix.needsUpdate = true; (smoke.current.geometry.getAttribute("aAlpha") as InstancedBufferAttribute).needsUpdate = true; }
    if (embers.current) { const a = embers.current.geometry.attributes.position as BufferAttribute; for (let i = 0; i < a.count; i++) { const phase = (i / a.count + t * (0.035 + (i % 4) * 0.004)) % 1; a.setXYZ(i, -1.1 + Math.sin(i * 7 + t * 0.25) * (0.12 + phase * 0.4), 0.15 + phase * 3.6, -1.1 + Math.cos(i * 11 + t * 0.2) * 0.16); } a.needsUpdate = true; }
  });

  return <group>
    <instancedMesh ref={windows} args={[undefined, windowMaterial, 3]} position={[-1.1, 1.55, 3.91]}><planeGeometry args={[0.48, 1.1]} /></instancedMesh>
    <pointLight ref={light} position={[-1.1, 1.25, -1.1]} color="#E4572E" intensity={1.8} distance={12} castShadow={false} />
    <group ref={flameGroup} position={[-1.1, 0.2, 2.72]}><instancedMesh ref={flames} args={[undefined, flameMaterial, 7]}><planeGeometry args={[1.45, 2.35]} /></instancedMesh></group>
    <instancedMesh ref={smoke} args={[undefined, smokeMaterial, 72]} position={[-1.1, 0.2, 3.32]} frustumCulled={false}>
      <planeGeometry args={[1, 1]}><instancedBufferAttribute attach="attributes-aAlpha" args={[new Float32Array(72).fill(0.5), 1]} /></planeGeometry>
    </instancedMesh>
    <mesh position={[-1.1, 4.1, 3.4]}><planeGeometry args={[3.2, 2]} /><meshBasicMaterial color="#2b2b2b" transparent opacity={0.09} depthWrite={false} /></mesh>
    <mesh position={[-1.1, 7.4, 3.2]}><planeGeometry args={[3.8, 2.2]} /><meshBasicMaterial color="#2b2b2b" transparent opacity={0.055} depthWrite={false} /></mesh>
    <points ref={embers}><bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array(90), 3]} /></bufferGeometry><pointsMaterial color="#FFC36D" size={0.075} sizeAttenuation transparent opacity={0.78} depthWrite={false} blending={AdditiveBlending} /></points>
  </group>;
}
