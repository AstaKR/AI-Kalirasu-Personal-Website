import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GlobeSvg from "../components/sections/GlobeSvg";

describe("operations panels use light SVG instead of 3D", () => {
  it("the globe is an SVG with 14 hub dots (one per hospital branch) and spinning meridians", () => {
    const html = renderToStaticMarkup(<GlobeSvg />);
    expect(html).toContain("<svg");
    expect(html.match(/data-hub/g)).toHaveLength(14);
    expect(html).toContain("globe-meridian");
    expect(html).toContain('aria-hidden="true"');
  });
  it("Panels no longer loads 3D scenes", () => {
    const src = readFileSync("components/sections/Panels.tsx", "utf8");
    expect(src).not.toContain("Lazy3D");
    expect(src).toContain("<GlobeSvg />");
    expect(src).toContain("<RobotStatic />");
  });
  it("the two panel 3D scenes are removed", () => {
    for (const f of ["components/three/Robot3D.tsx", "components/three/NetworkGlobe.tsx", "components/three/Lazy3D.tsx"]) {
      expect(existsSync(f), f).toBe(false);
    }
  });
  it("meridians spin with CSS, so reduced motion stops them", () => {
    expect(readFileSync("app/globals.css", "utf8")).toContain("@keyframes globe-turn");
  });
});
