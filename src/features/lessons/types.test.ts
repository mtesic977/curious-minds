import { describe, expect, it } from "vitest";
import {
  isInteractionState,
  isLesson,
  isLessonResponse,
  type Lesson,
} from "@/features/lessons/types";

const lesson: Lesson = {
  id: 1,
  category: "Science",
  readTime: "20 sec read",
  title: "A valid lesson",
  summary: "A useful summary.",
  takeaway: "A useful takeaway.",
  source: "Example",
  sourceUrl: "https://example.com",
  accent: "#b7ed64",
  illustration: "orbit",
};

describe("lesson runtime validation", () => {
  it("accepts a complete lesson", () => {
    expect(isLesson(lesson)).toBe(true);
  });

  it.each([
    { ...lesson, category: "Unknown" },
    { ...lesson, illustration: "unknown" },
    { ...lesson, id: "1" },
    { ...lesson, title: 42 },
  ])("rejects invalid lesson fields", (candidate) => {
    expect(isLesson(candidate)).toBe(false);
  });

  it("validates a complete API response", () => {
    expect(isLessonResponse({
      lessons: [lesson],
      generatedAt: "2026-01-01T00:00:00.000Z",
    })).toBe(true);
  });

  it("rejects a response containing an invalid lesson", () => {
    expect(isLessonResponse({
      lessons: [{ ...lesson, category: "Unknown" }],
      generatedAt: "2026-01-01T00:00:00.000Z",
    })).toBe(false);
  });
});

describe("interaction runtime validation", () => {
  it("accepts integer lesson identifiers", () => {
    expect(isInteractionState({
      likedLessonIds: [1, 3],
      savedLessonIds: [2],
    })).toBe(true);
  });

  it.each([
    { likedLessonIds: ["1"], savedLessonIds: [] },
    { likedLessonIds: [1.5], savedLessonIds: [] },
    { likedLessonIds: [], savedLessonIds: "1" },
    { likedLessonIds: [] },
  ])("rejects malformed state", (candidate) => {
    expect(isInteractionState(candidate)).toBe(false);
  });
});
