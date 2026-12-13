import { describe, expect, it } from "vitest";
import type { Lesson } from "@/features/lessons/types";
import { variedLessonOrder } from "@/features/lessons/services/lesson-order";

const lesson = (id: number, category: Lesson["category"]): Lesson => ({
  id,
  category,
  readTime: "20 sec read",
  title: `Lesson ${id}`,
  summary: "A useful summary.",
  takeaway: "A useful takeaway.",
  source: "Source",
  sourceUrl: "https://example.com",
  accent: "#b7ed64",
  illustration: "orbit",
});

describe("variedLessonOrder", () => {
  it("keeps every lesson exactly once", () => {
    const lessons = [
      lesson(1, "Science"),
      lesson(2, "Nature"),
      lesson(3, "Science"),
      lesson(4, "Mind"),
    ];

    expect(variedLessonOrder(lessons, () => 0.2).map((item) => item.id).sort()).toEqual([1, 2, 3, 4]);
  });

  it("round-robins categories to reduce repeated topics", () => {
    const ordered = variedLessonOrder([
      lesson(1, "Science"),
      lesson(2, "Science"),
      lesson(3, "Nature"),
      lesson(4, "Nature"),
      lesson(5, "Mind"),
      lesson(6, "Mind"),
    ], () => 0.99);

    expect(ordered.slice(0, 3).map((item) => item.category)).toEqual(
      expect.arrayContaining(["Science", "Nature", "Mind"]),
    );
  });
});
