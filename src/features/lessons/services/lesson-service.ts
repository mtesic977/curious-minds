import "server-only";

import { seedLessons } from "@/features/lessons/data/seed-lessons";
import type { LessonResponse } from "@/features/lessons/types";
import { PostgresLessonService } from "@/features/lessons/services/postgres-lesson-service";

export interface LessonService {
  getLessons(): Promise<LessonResponse>;
}

class LocalLessonService implements LessonService {
  async getLessons(): Promise<LessonResponse> {
    return {
      lessons: structuredClone(seedLessons),
      generatedAt: new Date().toISOString(),
    };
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

    return new PostgresLessonService(
      connectionString,
      process.env.DATABASE_SSL === "true",
    );
  }

  throw new Error(`Unsupported LESSON_DATA_SOURCE: ${dataSource}.`);
}

export const lessonService = createLessonService();
