import {
  isInteractionState,
  isLessonResponse,
  type InteractionKind,
  type InteractionState,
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

export async function fetchInteractions(signal?: AbortSignal): Promise<InteractionState> {
  const response = await fetch("/api/interactions", {
    method: "GET",
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Unable to load saved and liked lessons.");
  }

  const payload: unknown = await response.json();
  if (!isInteractionState(payload)) {
    throw new Error("The interactions API returned an invalid response.");
  }

  return payload;
}

export async function updateInteraction(
  lessonId: number,
  kind: InteractionKind,
  active: boolean,
): Promise<InteractionState> {
  const response = await fetch("/api/interactions", {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lessonId, kind, active }),
  });

  if (!response.ok) {
    throw new Error(`Unable to update ${kind === "liked" ? "like" : "saved lesson"}.`);
  }

  const payload: unknown = await response.json();
  if (!isInteractionState(payload)) {
    throw new Error("The interactions API returned an invalid response.");
  }

  return payload;
}
