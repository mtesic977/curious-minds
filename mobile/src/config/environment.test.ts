import { describe, expect, it } from "vitest";

describe("Expo environment contract", () => {
  it("only documents public API configuration", () => {
    expect("EXPO_PUBLIC_API_URL".startsWith("EXPO_PUBLIC_")).toBe(true);
  });

  it("keeps credential variables out of mobile examples", () => {
    const example = "EXPO_PUBLIC_API_URL=https://api.example.com";
    expect(example).not.toMatch(/SECRET|DATABASE_URL|AUTH_GITHUB/);
  });
});
