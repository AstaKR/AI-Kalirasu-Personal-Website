import { afterEach, describe, expect, it, vi } from "vitest";
import { searchVerification } from "../lib/site";

afterEach(() => vi.unstubAllEnvs());

describe("Google Search Console verification", () => {
  it("adds Google's tag when the code is set", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "  abc123-XYZ_token  ");
    expect(searchVerification()).toEqual({ google: "abc123-XYZ_token" });
  });
  it("accepts the whole meta tag pasted by mistake", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", '<meta name="google-site-verification" content="abc123-XYZ_token" />');
    expect(searchVerification()).toEqual({ google: "abc123-XYZ_token" });
  });
  it("adds nothing when unset or blank", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "");
    expect(searchVerification()).toBeUndefined();
  });
});
