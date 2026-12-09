"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const RADIUS = 2.2;

// deterministic pseudo-random so renders stay pure
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = [];
  const phi = Math.PI * (Math.sqrt(5) - 1);
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = phi * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

function Network({ nodeCount }: { nodeCount: number }) {
  const group = useRef<THREE.Group>(null);
  const pulses = useRef<THREE.InstancedMesh>(null);

  const { nodes, hubs, lineGeo, edges } = useMemo(() => {
    const nodes = fibonacciSphere(nodeCount, RADIUS);
    // 14 "hub" nodes = hospital branches
    const step = Math.floor(nodeCount / 14);
    const hubs = Array.from({ length: 14 }, (_, i) => nodes[i * step]);
    const edges: [THREE.Vector3, THREE.Vector3][] = [];
    const maxDist = RADIUS * 0.42;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < maxDist) edges.push([nodes[i], nodes[j]]);
      }
    }
    // hub-to-hub long links (the VPN mesh)
    for (let i = 0; i < hubs.length; i++) edges.push([hubs[i], hubs[(i + 3) % hubs.length]]);
    const positions = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], k) => positions.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6));
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { nodes, hubs, lineGeo, edges };
  }, [nodeCount]);

  const nodeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints(nodes);
    return g;
  }, [nodes]);

  const pulseState = useMemo(
    () => {
      const rnd = seeded(42);
      return Array.from({ length: 40 }, () => ({
        edge: Math.floor(rnd() * edges.length),
        t: rnd(),
        speed: 0.25 + rnd() * 0.5,
      }));
    },
    [edges.length],
  );

  const tmp = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.08;
      const { x, y } = state.pointer;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, y * 0.25, 0.05);
      group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -x * 0.1, 0.05);
    }
    if (pulses.current) {
      pulseState.forEach((p, i) => {
        p.t += delta * p.speed;
        if (p.t > 1) {
          p.t = 0;
          p.edge = Math.floor(Math.random() * edges.length);
        }
        const [a, b] = edges[p.edge];
        pos.lerpVectors(a, b, p.t);
        tmp.position.copy(pos);
        tmp.scale.setScalar(0.6 + Math.sin(p.t * Math.PI) * 0.8);
        tmp.updateMatrix();
        pulses.current!.setMatrixAt(i, tmp.matrix);
      });
      pulses.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#2e75b6" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <points geometry={nodeGeo}>
        <pointsMaterial color="#7dd3fc" size={0.045} sizeAttenuation transparent opacity={0.9} />
      </points>
      {hubs.map((h, i) => (
        <mesh key={i} position={h}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color="#19B6FF" />
        </mesh>
      ))}
      <instancedMesh ref={pulses} args={[undefined, undefined, pulseState.length]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#a5f3fc" blending={THREE.AdditiveBlending} transparent />
      </instancedMesh>
      <mesh>
        <sphereGeometry args={[RADIUS * 0.98, 48, 48]} />
        <meshBasicMaterial color="#0b1630" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

/** `active` false pauses rendering (e.g. while the panel is off-screen). */
export default function NetworkGlobe({ active = true }: { active?: boolean }) {
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  return (
    <Canvas
      camera={{ position: [0, 0, 5.4], fov: 45 }}
      dpr={[1, small ? 1.5 : 2]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Network nodeCount={small ? 110 : 160} />
      <Sparkles count={small ? 20 : 40} scale={[7, 4, 3]} size={1.6} speed={0.3} color="#60a5fa" opacity={0.6} />
    </Canvas>
  );
}
