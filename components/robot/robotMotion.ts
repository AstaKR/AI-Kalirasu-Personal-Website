/** Pure motion logic for the page robot: what it does, where it stands and which way it faces. */

export type RobotClip = "Idle" | "Walking" | "Running" | "Wave" | "ThumbsUp" | "Jump" | "Yes" | "Dance";

/** Clip lengths in seconds, read from public/robot/robot.glb. */
export const CLIP_SECONDS: Record<RobotClip, number> = {
  Idle: 3.33,
  Walking: 0.96,
  Running: 0.96,
  Wave: 1.83,
  ThumbsUp: 1.58,
  Jump: 0.71,
  Yes: 1.67,
  Dance: 3.33,
};

/** The robot moves between these two spots in its box. */
export const SPOT = 0.3;
export const WALK_SECONDS = 1.4;
/** Seconds without a section change before it dances. */
export const DANCE_AFTER = 25;

const REACTIONS: Record<string, RobotClip> = {
  top: "Wave",
  about: "Yes",
  experience: "Yes",
  services: "Yes",
  projects: "ThumbsUp",
  products: "ThumbsUp",
  hire: "Jump",
  contact: "Jump",
};

export function reactionFor(section: string): RobotClip {
  return REACTIONS[section] ?? "Yes";
}

export type RobotPlan = {
  start: number;
  fromX: number;
  toX: number;
  /** Seconds of walking first (0 for a dance). */
  walk: number;
  clip: RobotClip;
  /** How long the reaction plays. */
  secs: number;
};

/** A section change: walk to the other spot, then react. "dance" dances where it stands. */
export function planFor(section: string, fromX: number, now: number): RobotPlan {
  if (section === "dance") {
    return { start: now, fromX, toX: fromX, walk: 0, clip: "Dance", secs: CLIP_SECONDS.Dance };
  }
  const clip = reactionFor(section);
  const toX = fromX > 0 ? -SPOT : SPOT;
  return { start: now, fromX, toX, walk: WALK_SECONDS, clip, secs: CLIP_SECONDS[clip] };
}

export type RobotPose = { clip: RobotClip; x: number; rotY: number; done: boolean };

export function poseAt(plan: RobotPlan | null, now: number): RobotPose {
  if (!plan) return { clip: "Idle", x: SPOT, rotY: 0, done: true };
  const t = now - plan.start;
  if (t < plan.walk) {
    const k = Math.max(0, t) / plan.walk;
    const eased = k * k * (3 - 2 * k);
    return {
      clip: "Walking",
      x: plan.fromX + (plan.toX - plan.fromX) * eased,
      rotY: plan.toX > plan.fromX ? Math.PI / 2 : -Math.PI / 2,
      done: false,
    };
  }
  if (t < plan.walk + plan.secs) return { clip: plan.clip, x: plan.toX, rotY: 0, done: false };
  return { clip: "Idle", x: plan.toX, rotY: 0, done: true };
}

export function shouldDance(lastActivity: number, now: number): boolean {
  return now - lastActivity >= DANCE_AFTER;
}

export function robotAllowed(env: { webgl: boolean; saveData?: boolean; deviceMemory?: number }): boolean {
  if (!env.webgl || env.saveData === true) return false;
  return env.deviceMemory === undefined || env.deviceMemory > 2;
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const KEY = "robot-hidden";

export function readHidden(storage: Store | null): boolean {
  try {
    return storage?.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function writeHidden(storage: Store | null, hidden: boolean): void {
  try {
    if (hidden) storage?.setItem(KEY, "1");
    else storage?.removeItem(KEY);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit only.
  }
}

/** Longest step the robot's own clock takes in one frame, so a long gap never jumps ahead. */
const MAX_STEP = 0.05;

/**
 * The robot's running state with its own clock (the renderer's clock restarts whenever drawing
 * pauses). Call tick() every drawn frame and hold() whenever drawing pauses.
 */
export function createRobotBrain(startSection: string) {
  let t = 0;
  let plan: RobotPlan | null = null;
  let current = startSection;
  let lastActivity = 0;
  let danced = false;
  let held = false;
  return {
    /** Drawing paused (chat open, tab hidden): on return, catch up with the page silently. */
    hold() {
      held = true;
    },
    tick(dt: number, section: string, reduced: boolean): RobotPose {
      t += Math.min(Math.max(dt, 0), MAX_STEP);
      if (held || reduced) {
        // Sections passed while paused or while standing still get no reaction.
        held = false;
        if (section !== current) {
          current = section;
          lastActivity = t;
          danced = false;
        }
        if (reduced) {
          plan = null;
          lastActivity = t;
          return poseAt(null, t);
        }
      }
      const pose = poseAt(plan, t);
      if (section !== current) {
        current = section;
        plan = planFor(section, pose.x, t);
        lastActivity = t;
        danced = false;
      } else if (pose.done && !danced && shouldDance(lastActivity, t)) {
        plan = planFor("dance", pose.x, t);
        danced = true;
      }
      return poseAt(plan, t);
    },
  };
}

/** Screens wide enough for the robot to sit in the corner without covering text. */
export const ROBOT_MEDIA = "(min-width: 1280px)";
