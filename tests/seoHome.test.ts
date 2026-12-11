import { describe, expect, it } from "vitest";
import { metadata } from "../lib/siteMeta";
import { personJsonLd } from "../lib/jsonld";
import { profile } from "../lib/profile";

describe("home page search and sharing details", () => {
  it("title names the role and the city for both recruiters and clients", () => {
    expect(metadata.title).toBe("Kalirasu K | IT Manager & Healthcare IT Consultant, Chennai");
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
  });

  it("shares with a proper 1200x630 image", () => {
    const og = metadata.openGraph as { images: { url: string; width: number; height: number; alt: string }[] };
    expect(og.images[0]).toMatchObject({ url: "/og.png", width: 1200, height: 630 });
    expect(og.images[0].alt).toMatch(/Kalirasu K/);
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", images: ["/og.png"] });
  });

  it("tells Google what he knows, from the expertise list only", () => {
    const p = personJsonLd("https://example.test");
    expect(p.knowsAbout).toEqual(profile.expertise.map((e) => e.title));
    expect(p.knowsLanguage).toEqual(profile.languages);
    expect(p.description).toBe(profile.tagline);
  });
});

describe("sharing image file", () => {
  it("is 1200x630 and small enough for WhatsApp previews", async () => {
    const sharp = (await import("sharp")).default;
    const fs = await import("node:fs");
    const m = await sharp("public/og.png").metadata();
    expect([m.width, m.height]).toEqual([1200, 630]);
    expect(fs.statSync("public/og.png").size).toBeLessThan(300_000);
  });
});

describe("visitor statistics", () => {
  it("the layout includes Vercel Analytics", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("app/layout.tsx", "utf8");
    expect(src).toContain('import { Analytics } from "@vercel/analytics/next"');
    // Only on Vercel: elsewhere the script does not exist and would log errors.
    expect(src).toContain("{process.env.VERCEL && <Analytics />}");
  });
});
