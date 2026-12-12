import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createRig, releaseRig, type RigRef } from "@/components/robot/rig";

const root = () => {
  const o = new THREE.Object3D();
  const clips = ["Idle", "Wave"].map((n) => new THREE.AnimationClip(n, 1, [new THREE.NumberKeyframeTrack(".position[x]", [0, 1], [0, 1])]));
  return { o, clips };
};

describe("page robot rig", () => {
  it("after a cleanup the old animations are dropped, so the next frame builds fresh ones that play", () => {
    const { o, clips } = root();
    const ref: RigRef = { current: createRig(o, clips) };
    ref.current!.actions.Idle!.play();
    ref.current!.mixer.update(0.1);

    releaseRig(ref, o); // what the effect cleanup does (React runs it once on mount in development)
    expect(ref.current).toBeNull();

    ref.current = createRig(o, clips);
    expect(() => ref.current!.actions.Wave!.reset().play()).not.toThrow();
  });

  it("the scene uses the shared release, not a bare uncacheRoot", () => {
    const src = readFileSync("components/robot/RobotScene.tsx", "utf8");
    expect(src).toContain("releaseRig(rig, scene)");
    expect(src).not.toMatch(/rig\.current\?\.mixer\.uncacheRoot/);
  });
});
