import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(join(__dirname, "..", "app", "page.tsx"), "utf8");

describe("page hydration is split up", () => {
  it("wraps every section below the hero in its own Suspense boundary so React can yield between them", () => {
    for (const c of ["Stats", "Panels", "About", "Experience", "Services", "Products", "Hire", "Contact"]) {
      expect(page).toMatch(new RegExp(String.raw`<Suspense>\s*<${c} />\s*</Suspense>`));
    }
  });
  it("keeps the hero outside any boundary so it hydrates first", () => {
    expect(page).not.toMatch(/<Suspense>\s*<Hero \/>/);
  });
});
