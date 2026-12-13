import { describe, expect, it } from "vitest";
import { contentSources } from "@/features/content/content-sources";

describe("content source catalog", () => {
  it("provides a broad set of no-key and optional-key providers", () => {
    expect(contentSources.length).toBeGreaterThanOrEqual(7);
    expect(contentSources.some((source) => source.id === "wikimedia")).toBe(true);
    expect(contentSources.some((source) => source.id === "medlineplus")).toBe(true);
    expect(contentSources.some((source) => source.id === "nasa")).toBe(true);
  });

  it("documents a safe recommendation and caution for every source", () => {
    for (const source of contentSources) {
      expect(source.recommendedUse.length).toBeGreaterThan(10);
      expect(source.caution.length).toBeGreaterThan(10);
      expect(source.url).toMatch(/^https:\/\//);
    }
  });
});
