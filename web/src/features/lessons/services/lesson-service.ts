import "server-only";

import { seedLessons } from "@/features/lessons/data/seed-lessons";
import type {
  InteractionKind,
  InteractionState,
  LessonResponse,
} from "@/features/lessons/types";
import { PostgresLessonService } from "@/features/lessons/services/postgres-lesson-service";
import { variedLessonOrder } from "@/features/lessons/services/lesson-order";

export interface LessonService {
  getLessons(): Promise<LessonResponse>;
  getInteractions(sessionHash: string, userId?: string): Promise<InteractionState>;
  setInteraction(
    sessionHash: string,
    lessonId: number,
    kind: InteractionKind,
    active: boolean,
    userId?: string,
  ): Promise<InteractionState>;
  migrateAnonymousInteractions(sessionHash: string, userId: string): Promise<void>;
}

class LocalLessonService implements LessonService {
  private readonly interactions = new Map<string, Map<number, { liked: boolean; saved: boolean }>>();

  async getLessons(): Promise<LessonResponse> {
    return {
      lessons: variedLessonOrder(structuredClone(seedLessons)),
      generatedAt: new Date().toISOString(),
    };
  }

  async getInteractions(sessionHash: string, userId?: string): Promise<InteractionState> {
    const interactions = this.interactions.get(userId ?? sessionHash);
    return {
      likedLessonIds: interactions
        ? [...interactions].filter(([, state]) => state.liked).map(([id]) => id)
        : [],
      savedLessonIds: interactions
        ? [...interactions].filter(([, state]) => state.saved).map(([id]) => id)
        : [],
    };
  }

  async setInteraction(
    sessionHash: string,
    lessonId: number,
    kind: InteractionKind,
    active: boolean,
    userId?: string,
  ): Promise<InteractionState> {
    if (!seedLessons.some((lesson) => lesson.id === lessonId)) {
      throw new Error("Lesson not found.");
    }

    const storageKey = userId ?? sessionHash;
    const interactions = this.interactions.get(storageKey) ?? new Map();
    const state = interactions.get(lessonId) ?? { liked: false, saved: false };
    state[kind] = active;
    interactions.set(lessonId, state);
    this.interactions.set(storageKey, interactions);
    return this.getInteractions(sessionHash, userId);
  }

  async migrateAnonymousInteractions(sessionHash: string, userId: string): Promise<void> {
    const anonymous = this.interactions.get(sessionHash);
    if (!anonymous) return;

    this.interactions.set(userId, new Map([...(this.interactions.get(userId) ?? []), ...anonymous]));
    this.interactions.delete(sessionHash);
  }
}

function createLessonService(): LessonService {
  const dataSource = process.env.LESSON_DATA_SOURCE ?? "local";

  if (dataSource === "local") {
    return new LocalLessonService();
  }

  if (dataSource === "postgres") {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is required when LESSON_DATA_SOURCE=postgres.");
    }

    return new PostgresLessonService();
  }

  throw new Error(`Unsupported LESSON_DATA_SOURCE: ${dataSource}.`);
}

export const lessonService = createLessonService();
