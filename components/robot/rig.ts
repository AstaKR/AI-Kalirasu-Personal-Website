import * as THREE from "three";

/** The robot's animation player and one action per clip. */
export type RigCore = {
  mixer: THREE.AnimationMixer;
  actions: Partial<Record<string, THREE.AnimationAction>>;
  clip: string | null;
};
export type RigRef<T extends RigCore = RigCore> = { current: T | null };

export function createRig(root: THREE.Object3D, clips: THREE.AnimationClip[]): RigCore {
  const mixer = new THREE.AnimationMixer(root);
  return { mixer, actions: Object.fromEntries(clips.map((c) => [c.name, mixer.clipAction(c)])), clip: null };
}

/**
 * Stops and forgets the animations. The rig must be dropped too: actions from an uncached mixer
 * crash when played again ("Cannot set properties of undefined (setting '_cacheIndex')").
 */
export function releaseRig(ref: RigRef, root: THREE.Object3D) {
  ref.current?.mixer.stopAllAction();
  ref.current?.mixer.uncacheRoot(root);
  ref.current = null;
}
