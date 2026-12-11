import { describe, expect, it, vi } from "vitest";
import { createRobotBrain, DANCE_AFTER, SPOT, WALK_SECONDS } from "../components/robot/robotMotion";
import { Quiet } from "../components/robot/RobotScene";

/** Runs the brain for `secs` seconds at 50 frames a second. */
const run = (b: ReturnType<typeof createRobotBrain>, secs: number, section: string, reduced = false) => {
  let p = b.tick(0, section, reduced);
  for (let i = 0; i < Math.round(secs * 50); i++) p = b.tick(0.02, section, reduced);
  return p;
};

describe("robot brain", () => {
  it("arrives quietly: the section on screen at start gets no reaction", () => {
    const b = createRobotBrain("projects");
    expect(run(b, 1, "projects")).toMatchObject({ clip: "Idle", x: SPOT });
  });
  it("keeps its own clock, so a long pause never leaves it walking on the spot", () => {
    const b = createRobotBrain("top");
    run(b, 90, "top");
    run(b, 0.5, "about"); // mid-walk
    b.hold(); // chat opened
    const back = run(b, 0.1, "about"); // chat closed: frames resume
    expect(back.clip).toBe("Walking"); // it simply carries on where it was
    expect(run(b, WALK_SECONDS + 2, "about").clip).toBe("Idle");
  });
  it("a giant frame gap (tab hidden for minutes) does not jump ahead", () => {
    const b = createRobotBrain("top");
    b.tick(0, "about", false);
    const p = b.tick(300, "about", false);
    expect(p.clip).toBe("Walking");
  });
  it("after a pause it does not react to sections scrolled past while hidden", () => {
    const b = createRobotBrain("top");
    run(b, 1, "top");
    b.hold();
    expect(run(b, 0.5, "contact")).toMatchObject({ clip: "Idle", rotY: 0 });
  });
  it("dances once after 25 s, then not again until the section changes", () => {
    const b = createRobotBrain("top");
    let danced = 0;
    let prev = "";
    for (let i = 0; i < (DANCE_AFTER * 3 + 5) * 50; i++) {
      const c = b.tick(0.02, "top", false).clip;
      if (c === "Dance" && prev !== "Dance") danced++;
      prev = c;
    }
    expect(danced).toBe(1);
    run(b, WALK_SECONDS + 3, "about");
    let again = false;
    for (let i = 0; i < (DANCE_AFTER + 1) * 50; i++) if (b.tick(0.02, "about", false).clip === "Dance") again = true;
    expect(again).toBe(true);
  });
  it("reduced motion stands still and leaving it does not replay old sections", () => {
    const b = createRobotBrain("top");
    expect(run(b, 30, "projects", true)).toMatchObject({ clip: "Idle", rotY: 0 });
    expect(run(b, 0.2, "projects", false).clip).toBe("Idle");
  });
});

describe("Quiet boundary", () => {
  it("tells the page when the 3D view fails", () => {
    const onError = vi.fn();
    const q = new Quiet({ onError, children: null });
    q.componentDidCatch(new Error("404"));
    expect(onError).toHaveBeenCalled();
    expect(Quiet.getDerivedStateFromError()).toEqual({ failed: true });
  });
});
