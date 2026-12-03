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

export type LessonDraft = Omit<Lesson, "id"> & {
  id?: number;
  status: "draft" | "published";
};

export type LessonValidationErrors = Partial<Record<keyof Omit<LessonDraft, "id" | "status">, string>>;

export function validateLessonDraft(value: unknown):
  | { valid: true; lesson: LessonDraft }
  | { valid: false; errors: LessonValidationErrors } {
  const draft = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const errors: LessonValidationErrors = {};

  if (!lessonCategories.includes(draft.category as LessonCategory)) {
    errors.category = "Select a category.";
  }
  if (typeof draft.readTime !== "string" || draft.readTime.trim().length === 0 || draft.readTime.length > 32) {
    errors.readTime = "Read time must contain 1 to 32 characters.";
  }
  if (typeof draft.title !== "string" || draft.title.trim().length < 8 || draft.title.length > 160) {
    errors.title = "Title must contain 8 to 160 characters.";
  }
  if (typeof draft.summary !== "string" || draft.summary.trim().length < 20 || draft.summary.length > 500) {
    errors.summary = "Summary must contain 20 to 500 characters.";
  }
  if (typeof draft.takeaway !== "string" || draft.takeaway.trim().length < 10 || draft.takeaway.length > 300) {
    errors.takeaway = "Takeaway must contain 10 to 300 characters.";
  }
  if (typeof draft.source !== "string" || draft.source.trim().length === 0 || draft.source.length > 120) {
    errors.source = "Source is required and must be at most 120 characters.";
  }
  if (typeof draft.sourceUrl !== "string") {
    errors.sourceUrl = "A valid HTTPS source URL is required.";
  } else {
    try {
      const url = new URL(draft.sourceUrl);
      if (url.protocol !== "https:") throw new Error("Invalid protocol");
    } catch {
      errors.sourceUrl = "A valid HTTPS source URL is required.";
    }
  }
  if (typeof draft.accent !== "string" || !/^#[0-9a-f]{6}$/i.test(draft.accent)) {
    errors.accent = "Choose a six-digit hex color.";
  }
  if (!["orbit", "leaf", "brain", "network", "pulse"].includes(String(draft.illustration))) {
    errors.illustration = "Select an illustration.";
  }
  if (draft.status !== "draft" && draft.status !== "published") {
    errors.title ??= "Invalid lesson status.";
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    lesson: {
      id: typeof draft.id === "number" ? draft.id : undefined,
      category: draft.category as LessonCategory,
      readTime: (draft.readTime as string).trim(),
      title: (draft.title as string).trim(),
      summary: (draft.summary as string).trim(),
      takeaway: (draft.takeaway as string).trim(),
      source: (draft.source as string).trim(),
      sourceUrl: (draft.sourceUrl as string).trim(),
      accent: (draft.accent as string).toLowerCase(),
      illustration: draft.illustration as Lesson["illustration"],
      status: draft.status as LessonDraft["status"],
    },
  };
}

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
