import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Every service page depends on its slug, so it can't share one instant App Shell (Next's
// "URL data outside of Suspense" insight). The pages are prerendered, so blocking is cheap.
it("service pages opt out of instant navigation validation", () => {
  expect(readFileSync("app/services/[slug]/page.tsx", "utf8")).toMatch(/^export const instant = false;$/m);
});
