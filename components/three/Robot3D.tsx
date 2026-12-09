"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function Robot() {
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (head.current) {
      head.current.position.y = Math.sin(t * 1.4) * 0.08 + 0.15;
      const { x, y } = state.pointer;
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, x * 0.5, 0.06);
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, -y * 0.3, 0.06);
    }
    if (eyes.current) {
      // blink every ~4 seconds
      const phase = t % 4;
      eyes.current.scale.y = phase > 3.85 ? 0.15 : 1;
    }
    if (ring1.current) ring1.current.rotation.z = t * 0.6;
    if (ring2.current) ring2.current.rotation.z = -t * 0.35;
  });

  return (
    <>
      <group ref={head}>
        {/* glossy shell */}
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <meshPhysicalMaterial color="#dcefff" roughness={0.18} metalness={0.15} clearcoat={1} clearcoatRoughness={0.1} emissive="#1d7cf2" emissiveIntensity={0.18} />
        </mesh>
        {/* dark face visor */}
        <mesh position={[0, -0.02, 0.42]} scale={[0.8, 0.6, 0.62]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshPhysicalMaterial color="#04101f" roughness={0.15} clearcoat={1} />
        </mesh>
        {/* happy arc eyes */}
        <group ref={eyes} position={[0, 0.02, 1.01]}>
          {[-0.26, 0.26].map((x) => (
            <mesh key={x} position={[x, -0.04, 0]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.12, 0.035, 12, 32, Math.PI]} />
              <meshBasicMaterial color="#7ff3ff" />
            </mesh>
          ))}
        </group>
        {/* headphones */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.98, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.22, 40]} />
            <meshStandardMaterial color="#6d7dff" emissive="#4f5bff" emissiveIntensity={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* holographic platform */}
      <group position={[0, -1.35, 0]} rotation={[-Math.PI / 2.25, 0, 0]}>
        <mesh ref={ring1}>
          <torusGeometry args={[1.25, 0.025, 16, 120]} />
          <meshBasicMaterial color="#22e1ff" />
        </mesh>
        <mesh ref={ring2}>
          <torusGeometry args={[1.7, 0.012, 16, 120, Math.PI * 1.6]} />
          <meshBasicMaterial color="#1d7cf2" transparent opacity={0.8} />
        </mesh>
        <mesh>
          <circleGeometry args={[1.2, 64]} />
          <meshBasicMaterial color="#22e1ff" transparent opacity={0.18} />
        </mesh>
      </group>
    </>
  );
}

/** `active` false pauses rendering (e.g. while the panel is off-screen). */
export default function Robot3D({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 4.6], fov: 40 }}
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <pointLight position={[-2, 1, 2]} intensity={14} color="#22e1ff" />
      <pointLight position={[2, -1, 2]} intensity={10} color="#8b5cf6" />
      <Robot />
    </Canvas>
  );
}
