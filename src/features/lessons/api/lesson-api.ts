import {
  isLessonResponse,
  type Lesson,
} from "@/features/lessons/types";

export async function fetchLessons(signal?: AbortSignal): Promise<Lesson[]> {
  const response = await fetch("/api/lessons", {
    method: "GET",
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Unable to load lessons (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!isLessonResponse(payload)) {
    throw new Error("The lessons API returned an invalid response.");
  }

  return payload.lessons;
}
