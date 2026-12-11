import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("glass panels are cheap to draw", () => {
  const css = readFileSync("app/globals.css", "utf8");
  it("the shared .glass surface no longer blurs what is behind it", () => {
    const glass = css.slice(css.indexOf(".glass {"), css.indexOf("}", css.indexOf(".glass {")));
    expect(glass).not.toContain("backdrop-filter");
  });
  it("only one element in the page blurs its background: the scrolled header", () => {
    expect(css.match(/backdrop-filter/g) ?? []).toHaveLength(0);
    expect(readFileSync("components/Navbar.tsx", "utf8")).toContain("backdrop-blur-xl");
  });
});
