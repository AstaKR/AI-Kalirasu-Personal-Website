import { describe, expect, it } from "vitest";
import { personJsonLd, toJsonLdScript } from "../lib/jsonld";
import { profile } from "../lib/profile";

describe("personJsonLd", () => {
  const data = personJsonLd("https://example.com");

  it("uses only profile facts", () => {
    expect(data.name).toBe(profile.name);
    expect(data.jobTitle).toBe(profile.role);
    expect(data.address.addressLocality).toBe("Chennai");
    expect(data.worksFor?.name).toMatch(/Deepam Hospitals/);
    expect(data.founder?.name).toBe("LevelUp Systems");
  });

  it("builds absolute URLs from the site URL", () => {
    expect(data.url).toBe("https://example.com");
    expect(data.image).toBe(`https://example.com${profile.photo}`);
  });
});

describe("toJsonLdScript", () => {
  it("escapes < so the data cannot close the script tag", () => {
    const out = toJsonLdScript({ x: "</script><b>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).x).toBe("</script><b>");
  });
});
