# Page robot: implementation plan

**Goal:** a 3D robot that stands above the chat button and reacts as visitors scroll.
**Spec:** docs/superpowers/specs/2026-12-11-page-robot-design.md
**Stack:** Next.js 16, React 19, R3F 9, drei 10 (useGLTF; meshopt is on by default), vitest.

## Review focus
1. **Fast scrolling** through several sections: no stacked or stuck moves. The latest section wins.
2. **Chat opened mid-move,** then closed: the robot comes back idle and doesn't replay old moves.
3. **Tab hidden for minutes:** no catch-up burst of moves or dances when the tab returns.
4. **Hidden state saved,** or localStorage blocked (private mode): no crash, and the robot is simply shown.
5. **The model fails to load:** nothing breaks; the robot just doesn't appear.

## Task 1: robot motion logic (`components/robot/robotMotion.ts`, `tests/robotMotion.test.ts`)
- `reactionFor(section: string): RobotClip`. Uses the spec's mapping; unknown sections get `"Yes"`.
- `planFor(section, fromX, now): RobotPlan`. A walk to the other side of the spot (x ±0.35, 1.4 s), then the reaction for its clip length.
- `poseAt(plan | null, now): { clip, x, rotY, done }`.
  - Facing: walking toward +x gives rotY +π/2; toward −x gives −π/2; otherwise rotY = 0.
  - x is interpolated during the walk.
  - After the plan ends, the clip is Idle.
- `shouldDance(lastActivity, now)`: true at 25 s or more.
- `robotAllowed({ webgl, saveData, deviceMemory })`.
- `readHidden(storage)` and `writeHidden(storage, v)`: safe when storage throws.
- Tests cover each function, including fast scrolling (a new plan replaces the old one) and storage that throws.

## Task 2: page robot (`components/robot/PageRobot.tsx`, `components/robot/Robot3D.tsx`; wired into `ChatWidget`)
- PageRobot (client):
  - capability gate, load and idle gate, hidden toggle, active-section tracking, "Ask me" bubble
  - button → `openChat()`
  - renders nothing while the chat is open
- Robot3D (lazy chunk): Canvas, useGLTF, an AnimationMixer crossfading 0.3 s, and the group position and rotation from `poseAt`.
  - frameloop "demand" when reduced, "never" when the tab is hidden
  - an error boundary that renders nothing
- Tests: PageRobot markup (hidden vs shown, labels) via renderToStaticMarkup.

## Task 3: browser check at 375 / 768 / 1280 / 1440, docs (README, SKILLS_ANALYSIS §13), final review, push.
