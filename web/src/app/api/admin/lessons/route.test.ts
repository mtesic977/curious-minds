import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdminApiSession: vi.fn(),
  getAdminLessons: vi.fn(),
  createAdminLesson: vi.fn(),
}));

vi.mock("@/features/admin/require-admin", () => ({
  requireAdminApiSession: mocks.requireAdminApiSession,
}));

vi.mock("@/features/admin/admin-lesson-service", () => ({
  getAdminLessons: mocks.getAdminLessons,
  createAdminLesson: mocks.createAdminLesson,
}));

import { GET, POST } from "@/app/api/admin/lessons/route";

const lesson = {
  category: "Science",
  readTime: "20 sec read",
  title: "A validated admin lesson",
  summary: "A sufficiently detailed summary for the API validation rules.",
  takeaway: "A sufficiently detailed takeaway for manual review.",
  source: "Example Source",
  sourceUrl: "https://example.com/lesson",
  accent: "#b7ed64",
  illustration: "orbit",
  status: "draft",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireAdminApiSession.mockResolvedValue({
    session: { user: { id: "admin-user" } },
  });
});

describe("admin lesson API", () => {
  it("hides the endpoint from unauthorized users", async () => {
    const response = new Response(JSON.stringify({ error: "Not found." }), { status: 404 });
    mocks.requireAdminApiSession.mockResolvedValue({ response });

    const result = await GET();
    expect(result.status).toBe(404);
    expect(mocks.getAdminLessons).not.toHaveBeenCalled();
  });

  it("returns validation errors without writing invalid content", async () => {
    const request = new Request("http://localhost/api/admin/lessons", {
      method: "POST",
      body: JSON.stringify({ ...lesson, sourceUrl: "http://example.com" }),
      headers: { "Content-Type": "application/json" },
    });

    const result = await POST(request);
    const payload = await result.json();

    expect(result.status).toBe(422);
    expect(payload.errors.sourceUrl).toBeDefined();
    expect(mocks.createAdminLesson).not.toHaveBeenCalled();
  });

  it("creates a validated draft under the authorized user", async () => {
    mocks.createAdminLesson.mockResolvedValue({ id: 8, ...lesson });
    const request = new Request("http://localhost/api/admin/lessons", {
      method: "POST",
      body: JSON.stringify(lesson),
      headers: { "Content-Type": "application/json" },
    });

    const result = await POST(request);
    expect(result.status).toBe(201);
    expect(mocks.createAdminLesson).toHaveBeenCalledWith(
      expect.objectContaining({ title: lesson.title, status: "draft" }),
      "admin-user",
    );
  });
});
