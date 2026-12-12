"use client";

// Kalirasu's AI assistant as a full-body 3D fox. The model's own clips (Survey, Walk, Run) play
// underneath; foxMotion adds the hops, spin, head nods and tail wag on top.
// Model: glTF sample "Fox" — model by PixelMannen (CC0), rigging and animation by tomkranis
// (CC BY 4.0), glTF conversion by AsoboStudio and scurest (CC BY 4.0).
import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, Suspense, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as THREE from "three";
import { foxPose, type FoxClip, type FoxMode } from "./foxMotion";

export const FOX_URL = "/twin/fox.glb";
export const FOX_POSTER = "/twin/fox-poster.webp";
const SCALE = 0.012; // the model is about 80 units tall; this makes it about 1 unit

type Rig = {
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  head?: THREE.Object3D;
  tail: THREE.Object3D[];
  clip: FoxClip | null;
  mode: FoxMode;
  modeAt: number;
  /** Own clock: the renderer's clock restarts whenever drawing pauses. */
  t: number;
};

function webglOk(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    // Release the probe context straight away; browsers allow only a few at once.
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

const subscribeVisible = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

function FoxModel({
  mode,
  talk,
  reduced,
}: {
  mode: FoxMode;
  talk: () => number;
  reduced: boolean;
}) {
  const { scene, animations } = useGLTF(FOX_URL);
  const group = useRef<THREE.Group>(null);
  const rig = useRef<Rig | null>(null);

  useFrame((_, dt) => {
    if (!rig.current) {
      const mixer = new THREE.AnimationMixer(scene);
      rig.current = {
        mixer,
        actions: Object.fromEntries(
          animations.map((c) => [c.name, mixer.clipAction(c)]),
        ),
        head: scene.getObjectByName("b_Head_05"),
        tail: ["b_Tail01_012", "b_Tail02_013", "b_Tail03_014"]
          .map((n) => scene.getObjectByName(n))
          .filter((o) => !!o),
        clip: null,
        mode,
        modeAt: 0,
        t: 0,
      };
    }
    const r = rig.current;
    r.t += Math.min(dt, 0.05);
    const now = r.t;
    if (r.mode !== mode) {
      r.mode = mode;
      r.modeAt = now;
    }
    const p = foxPose(mode, now - r.modeAt, talk(), reduced);

    if (r.clip !== p.clip) {
      const next = r.actions[p.clip];
      const prev = r.clip ? r.actions[r.clip] : null;
      next?.reset().play();
      if (prev && next) prev.crossFadeTo(next, reduced ? 0 : 0.35, false);
      r.clip = p.clip;
    }
    const action = r.actions[p.clip];
    if (action) action.timeScale = p.clipSpeed;
    r.mixer.update(reduced ? 0 : Math.min(dt, 0.05));

    // Procedural moves on top of the clip.
    r.head?.rotateX(p.headX);
    r.head?.rotateZ(p.headZ);
    r.tail.forEach((b, i) => b.rotateY(p.tail * (0.5 + i * 0.25)));
    const g = group.current;
    if (g) {
      g.position.set(p.x, p.y, 0);
      g.rotation.set(0, p.rotY, p.rotZ);
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} scale={SCALE} />
    </group>
  );
}

/** If the model or WebGL fails while loading or drawing, show the still image instead of
 *  letting the error reach the page. */
export class FoxBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn(
      "fox assistant: 3D view failed, showing the still image",
      error,
    );
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Props = {
  mode: FoxMode;
  talk: () => number;
  height: number;
  reduced: boolean;
};

export default function Fox3D({ mode, talk, height, reduced }: Props) {
  const [ok] = useState(webglOk);
  // Stop drawing while the tab is in the background.
  const tabHidden = useSyncExternalStore(subscribeVisible, () => document.hidden, () => false);
  const label = "Animated 3D fox, Kalirasu's AI assistant";

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={FOX_POSTER}
      alt={label}
      height={height}
      className="mx-auto w-auto object-contain"
      style={{ height }}
    />
  );
  if (!ok) return poster;
  return (
    <FoxBoundary fallback={poster}>
      <div
        role="img"
        aria-label={label}
        className="relative w-full"
        style={{ height }}
      >
        <Canvas
          frameloop={tabHidden ? "never" : reduced ? "demand" : "always"}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
          camera={{ fov: 26, position: [0, 0.7, 2.75] }}
          onCreated={({ camera }) => camera.lookAt(0, 0.4, 0)}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[2, 3, 2.5]} intensity={1.7} />
          <directionalLight
            position={[-2.5, 1.5, -1.5]}
            intensity={1.4}
            color="#FF9A4D"
          />
          <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
            <ringGeometry args={[0.62, 0.7, 64]} />
            <meshBasicMaterial color="#FF9A4D" transparent opacity={0.45} />
          </mesh>
          <Suspense fallback={null}>
            <FoxModel mode={mode} talk={talk} reduced={reduced} />
          </Suspense>
        </Canvas>
      </div>
    </FoxBoundary>
  );
}
