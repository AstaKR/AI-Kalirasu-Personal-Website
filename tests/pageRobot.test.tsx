import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RobotDock from "../components/robot/RobotDock";

const noop = () => {};
const dock = (over: Partial<Parameters<typeof RobotDock>[0]> = {}) =>
  renderToStaticMarkup(
    <RobotDock hidden={false} chatOpen={false} phone={false} onOpen={noop} onHide={noop} onShow={noop} {...over}>
      <i data-testid="robot-scene" />
    </RobotDock>,
  );

describe("RobotDock", () => {
  it("shows the robot with an open-chat button, an Ask me bubble and a hide button", () => {
    const html = dock();
    expect(html).toContain("robot-scene");
    expect(html).toContain('aria-label="Open the AI chat"');
    expect(html).toContain("Ask me");
    expect(html).toContain('aria-label="Hide robot"');
    expect(html).not.toContain("Show robot");
    expect(html).toContain("width:200px");
  });
  it("is smaller on phones", () => {
    expect(dock({ phone: true })).toContain("width:120px");
  });
  it("hidden by the visitor: only a Show robot button, and the scene is not rendered", () => {
    const html = dock({ hidden: true });
    expect(html).toContain('aria-label="Show robot"');
    expect(html).not.toContain("robot-scene");
    expect(html).not.toContain("Open the AI chat");
  });
  it("while the chat is open it stays mounted but is hidden from view and from screen readers", () => {
    const html = dock({ chatOpen: true });
    expect(html).toContain("robot-scene");
    expect(html).toMatch(/<div[^>]*hidden=""/);
  });
});
