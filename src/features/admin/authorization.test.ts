import { afterEach, describe, expect, it } from "vitest";
import { isAdminSession } from "@/features/admin/authorization";

const originalEmails = process.env.ADMIN_EMAILS;

afterEach(() => {
  process.env.ADMIN_EMAILS = originalEmails;
});

describe("admin authorization", () => {
  it("allows an allowlisted email case-insensitively", () => {
    process.env.ADMIN_EMAILS = "Owner@Example.com, editor@example.com";
    expect(isAdminSession({
      user: { email: "owner@example.COM" },
    })).toBe(true);
  });

  it("rejects an authenticated but non-allowlisted user", () => {
    process.env.ADMIN_EMAILS = "owner@example.com";
    expect(isAdminSession({
      user: { email: "visitor@example.com" },
    })).toBe(false);
  });

  it("rejects a missing session or email", () => {
    process.env.ADMIN_EMAILS = "owner@example.com";
    expect(isAdminSession(null)).toBe(false);
    expect(isAdminSession({ user: {} })).toBe(false);
  });
});
