import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RobotDock from "../components/robot/RobotDock";
import { ROBOT_MEDIA } from "../components/robot/robotMotion";
import { launcherClasses, restoreFocus } from "../components/chat/launcher";

const noop = () => {};
const dock = (over: Partial<Parameters<typeof RobotDock>[0]> = {}) =>
  renderToStaticMarkup(
    <RobotDock hidden={false} chatOpen={false} onHide={noop} onShow={noop} {...over}>
      <i data-testid="robot-scene" />
    </RobotDock>,
  );

describe("RobotDock", () => {
  it("shows the robot with only a hide button: no second chat entry", () => {
    const html = dock();
    expect(html).toContain("robot-scene");
    expect(html).toContain('aria-label="Hide robot"');
    expect(html).not.toContain("Open the AI chat");
    expect(html).not.toContain("Ask me");
    expect(html).not.toContain("Show robot");
    expect(html).toContain("width:200px");
  });
  it("hidden by the visitor: only a Show robot button, and the scene is not rendered", () => {
    const html = dock({ hidden: true });
    expect(html).toContain('aria-label="Show robot"');
    expect(html).not.toContain("robot-scene");
  });
  it("while the chat is open it stays mounted but is hidden from view and from screen readers", () => {
    const html = dock({ chatOpen: true });
    expect(html).toContain("robot-scene");
    expect(html).toMatch(/<div[^>]*hidden=""/);
  });
});

describe("robot placement", () => {
  it("only appears on wide screens, where it cannot cover text", () => {
    expect(ROBOT_MEDIA).toBe("(min-width: 1280px)");
    const src = readFileSync("components/robot/PageRobot.tsx", "utf8");
    expect(src).toContain("matchMedia(ROBOT_MEDIA)");
    expect(src).toMatch(/if \(!ready \|\| failed \|\| !wide\) return null;/);
  });
});

describe("one Ask AI entry per screen size", () => {
  it("floating button: phones always; wider screens only as Close while the chat is open", () => {
    expect(launcherClasses(false)).toContain("sm:hidden");
    expect(launcherClasses(true)).not.toContain("sm:hidden");
    expect(launcherClasses(true)).toContain("fixed bottom-5 right-5");
  });
});

describe("project tabs", () => {
  it("scroll sideways without a visible scrollbar", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toMatch(/\.project-tabs \{[^}]*scrollbar-width: none;/);
    expect(css).toContain(".project-tabs::-webkit-scrollbar { display: none; }");
  });
});

describe("header fits at every width", () => {
  it("full link row only from 1280 px; the menu button covers everything narrower", () => {
    const src = readFileSync("components/Navbar.tsx", "utf8");
    expect(src).toContain('className="mx-auto hidden items-center gap-0.5 xl:flex"');
    expect(src).toContain('className="ml-auto hidden !rounded-full sm:inline-flex xl:ml-0"');
    expect(src).not.toMatch(/lg:hidden|lg:flex|lg:ml-0/);
  });
});

describe("closing the chat gives keyboard focus back", () => {
  const el = (connected: boolean, shown: boolean) => {
    const calls: string[] = [];
    return { calls, node: { isConnected: connected, getClientRects: () => (shown ? [1] : []), focus: () => calls.push("focus") } };
  };
  it("to the button that opened it, when that button is still on screen", () => {
    const opener = el(true, true);
    const fallback = el(true, true);
    expect(restoreFocus(opener.node, fallback.node)).toBe(true);
    expect(opener.calls).toEqual(["focus"]);
    expect(fallback.calls).toEqual([]);
  });
  it("otherwise to the visible fallback (the floating button on phones)", () => {
    const opener = el(true, false);
    const fallback = el(true, true);
    expect(restoreFocus(opener.node, fallback.node)).toBe(true);
    expect(fallback.calls).toEqual(["focus"]);
  });
  it("does nothing when neither can take focus", () => {
    expect(restoreFocus(null, el(false, true).node)).toBe(false);
  });
});
