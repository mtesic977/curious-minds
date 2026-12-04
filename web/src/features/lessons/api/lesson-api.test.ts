import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchInteractions,
  fetchLessons,
  updateInteraction,
} from "@/features/lessons/api/lesson-api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("lesson API client", () => {
  it("returns valid lessons from the API", async () => {
    const payload = {
      lessons: [{
        id: 1,
        category: "Science",
        readTime: "20 sec read",
        title: "Lesson",
        summary: "Summary",
        takeaway: "Takeaway",
        source: "Source",
        sourceUrl: "https://example.com",
        accent: "#ffffff",
        illustration: "orbit",
      }],
      generatedAt: "2026-01-01T00:00:00.000Z",
    };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payload)));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchLessons()).resolves.toEqual(payload.lessons);
    expect(fetchMock).toHaveBeenCalledWith("/api/lessons", expect.objectContaining({
      method: "GET",
      cache: "no-store",
    }));
  });

  it("rejects unsuccessful lesson responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));

    await expect(fetchLessons()).rejects.toThrow("Unable to load lessons (503)");
  });

  it("rejects malformed interaction state", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ likedLessonIds: ["1"], savedLessonIds: [] })),
    ));

    await expect(fetchInteractions()).rejects.toThrow("invalid response");
  });

  it("sends and validates interaction updates", async () => {
    const state = { likedLessonIds: [2], savedLessonIds: [1] };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(state)));
    vi.stubGlobal("fetch", fetchMock);

    await expect(updateInteraction(2, "liked", true)).resolves.toEqual(state);
    expect(fetchMock).toHaveBeenCalledWith("/api/interactions", expect.objectContaining({
      method: "PUT",
      body: JSON.stringify({ lessonId: 2, kind: "liked", active: true }),
    }));
  });
});
