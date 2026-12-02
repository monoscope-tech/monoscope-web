import { describe, expect, it } from "vitest";
import { sameOriginHeaderUrls } from "../tracing";

describe("sameOriginHeaderUrls default trace-propagation allow-list", () => {
  const matches = (origin: string, url: string) => sameOriginHeaderUrls(origin).some(re => re.test(url));

  it("matches the same origin and its paths", () => {
    expect(matches("https://app.com", "https://app.com")).toBe(true);
    expect(matches("https://app.com", "https://app.com/v1/items")).toBe(true);
  });

  it("does NOT match a look-alike suffix host (the leak this prevents)", () => {
    // Regression: `^${location.origin}` (unescaped, unanchored) matched these,
    // leaking traceparent/baggage (session.id, tab.id) to an attacker origin.
    expect(matches("https://app.com", "https://app.com.evil.net/collect")).toBe(false);
    expect(matches("https://app.com", "https://app.comX/")).toBe(false);
  });

  it("treats the origin literally, not as a pattern", () => {
    // The `.` must be literal: `https://appXcom` must not match origin `https://app.com`.
    expect(matches("https://app.com", "https://appXcom/")).toBe(false);
  });

  it("does not match a different scheme or port", () => {
    expect(matches("https://app.com", "http://app.com/")).toBe(false);
    expect(matches("https://app.com:8443", "https://app.com/")).toBe(false);
  });
});
