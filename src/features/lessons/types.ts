export const lessonCategories = [
  "Science",
  "Nature",
  "Mind",
  "Technology",
  "Health",
] as const;

export type LessonCategory = (typeof lessonCategories)[number];
export type LessonFeedCategory = "For you" | LessonCategory;

export type Lesson = {
  id: number;
  category: LessonCategory;
  readTime: string;
  title: string;
  summary: string;
  takeaway: string;
  source: string;
  sourceUrl: string;
  accent: string;
  illustration: "orbit" | "leaf" | "brain" | "network" | "pulse";
};

export type LessonResponse = {
  lessons: Lesson[];
  generatedAt: string;
};

export type InteractionKind = "liked" | "saved";

export type InteractionState = {
  likedLessonIds: number[];
  savedLessonIds: number[];
};

export function isInteractionState(value: unknown): value is InteractionState {
  if (!value || typeof value !== "object") return false;

  const state = value as Record<string, unknown>;
  return (
    Array.isArray(state.likedLessonIds) &&
    state.likedLessonIds.every((id) => Number.isInteger(id)) &&
    Array.isArray(state.savedLessonIds) &&
    state.savedLessonIds.every((id) => Number.isInteger(id))
  );
}

export function isLesson(value: unknown): value is Lesson {
  if (!value || typeof value !== "object") return false;

  const lesson = value as Record<string, unknown>;
  return (
    typeof lesson.id === "number" &&
    lessonCategories.includes(lesson.category as LessonCategory) &&
    ["readTime", "title", "summary", "takeaway", "source", "sourceUrl", "accent"].every(
      (key) => typeof lesson[key] === "string",
    ) &&
    ["orbit", "leaf", "brain", "network", "pulse"].includes(String(lesson.illustration))
  );
}

export function isLessonResponse(value: unknown): value is LessonResponse {
  if (!value || typeof value !== "object") return false;

  const response = value as Record<string, unknown>;
  return (
    Array.isArray(response.lessons) &&
    response.lessons.every(isLesson) &&
    typeof response.generatedAt === "string"
  );
}
