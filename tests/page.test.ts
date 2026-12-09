import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(join(__dirname, "..", "app", "page.tsx"), "utf8");

describe("page sections stay in the server HTML", () => {
  it("never wraps a section in Suspense (cacheComponents outlines boundaries into hidden blocks that no-JS visitors never see)", () => {
    expect(page).not.toMatch(/<Suspense/);
  });
});
