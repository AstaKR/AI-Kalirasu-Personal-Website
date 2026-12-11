"use client";

// The page robot in 3D. Model: "RobotExpressive" by Tomás Laulhé (Quaternius), CC0;
// facial morph targets by Don McCurdy. Trimmed to 8 clips and meshopt-compressed.
import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, Suspense, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { SPOT, planFor, poseAt, shouldDance, type RobotClip, type RobotPlan } from "./robotMotion";

export const ROBOT_URL = "/robot/robot.glb";
/** Robot height in scene units after scaling. */
const HEIGHT = 1;

type Rig = {
  mixer: THREE.AnimationMixer;
  actions: Partial<Record<RobotClip, THREE.AnimationAction>>;
  clip: RobotClip | null;
  plan: RobotPlan | null;
  section: string;
  lastActivity: number;
};

function RobotModel({ section, reduced }: { section: string; reduced: boolean }) {
  const { scene, animations } = useGLTF(ROBOT_URL);
  const group = useRef<THREE.Group>(null);
  const fit = useRef<THREE.Group>(null);
  const rig = useRef<Rig | null>(null);

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime;
    if (!rig.current) {
      // Scale the model to HEIGHT and stand it on the floor (on the wrapper, not the shared model).
      const f = fit.current;
      if (f) {
        f.scale.setScalar(1);
        f.position.set(0, 0, 0);
        f.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(f);
        const h = box.max.y - box.min.y || 1;
        f.scale.setScalar(HEIGHT / h);
        f.position.y = (-box.min.y * HEIGHT) / h;
      }
      const mixer = new THREE.AnimationMixer(scene);
      rig.current = {
        mixer,
        actions: Object.fromEntries(animations.map((c) => [c.name, mixer.clipAction(c)])),
        clip: null,
        plan: null,
        // Arrive quietly: the section on screen when the robot appears gets no reaction.
        section,
        lastActivity: now,
      };
    }
    const r = rig.current;
    if (!reduced) {
      if (section !== r.section) {
        r.section = section;
        r.plan = planFor(section, poseAt(r.plan, now).x, now);
        r.lastActivity = now;
      } else if (poseAt(r.plan, now).done && shouldDance(r.lastActivity, now)) {
        r.plan = planFor("dance", poseAt(r.plan, now).x, now);
        r.lastActivity = now;
      }
    }
    const p = poseAt(reduced ? null : r.plan, now);
    if (r.clip !== p.clip) {
      const next = r.actions[p.clip];
      const prev = r.clip ? r.actions[r.clip] : undefined;
      next?.reset().play();
      if (prev && next) prev.crossFadeTo(next, reduced ? 0 : 0.3, false);
      r.clip = p.clip;
    }
    r.mixer.update(reduced ? 0 : Math.min(dt, 0.05));
    const g = group.current;
    if (g) {
      g.position.x = p.x;
      // Turn smoothly toward the way it is going, never more than a quarter turn per 0.1 s.
      const diff = p.rotY - g.rotation.y;
      g.rotation.y += reduced ? diff : Math.sign(diff) * Math.min(Math.abs(diff), dt * 12);
    }
  });

  return (
    <group ref={group} position-x={SPOT}>
      <group ref={fit}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

/** If the model or WebGL fails, the robot just isn't there; the page carries on. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("page robot: 3D view failed, hiding it", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = { section: string; reduced: boolean; paused: boolean };

export default function RobotScene({ section, reduced, paused }: Props) {
  return (
    <Quiet>
      <Canvas
        frameloop={paused ? "never" : reduced ? "demand" : "always"}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        camera={{ fov: 30, position: [0, 0.7, 2.2] }}
        onCreated={({ camera }) => camera.lookAt(0, 0.56, 0)}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 3, 2.5]} intensity={1.8} />
        <directionalLight position={[-2.5, 1.5, -1.5]} intensity={1.4} color="#19B6FF" />
        <Suspense fallback={null}>
          <RobotModel section={section} reduced={reduced} />
        </Suspense>
      </Canvas>
    </Quiet>
  );
}
