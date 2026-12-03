import "server-only";

import { Pool } from "pg";
import type { LessonResponse } from "@/features/lessons/types";
import { isLesson } from "@/features/lessons/types";
import type { LessonService } from "@/features/lessons/services/lesson-service";

type LessonRow = {
  id: number;
  category: string;
  read_time: string;
  title: string;
  summary: string;
  takeaway: string;
  source: string;
  source_url: string;
  accent: string;
  illustration: string;
};

export class PostgresLessonService implements LessonService {
  private readonly pool: Pool;

  constructor(connectionString: string, ssl: boolean) {
    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: ssl ? { rejectUnauthorized: true } : undefined,
    });
  }

  async getLessons(): Promise<LessonResponse> {
    const result = await this.pool.query<LessonRow>(`
      SELECT
        id,
        category,
        read_time,
        title,
        summary,
        takeaway,
        source,
        source_url,
        accent,
        illustration
      FROM lessons
      ORDER BY id ASC
    `);

    const lessons = result.rows.map((row) => ({
      id: Number(row.id),
      category: row.category,
      readTime: row.read_time,
      title: row.title,
      summary: row.summary,
      takeaway: row.takeaway,
      source: row.source,
      sourceUrl: row.source_url,
      accent: row.accent,
      illustration: row.illustration,
    }));

    if (!lessons.every(isLesson)) {
      throw new Error("PostgreSQL returned lesson data that does not match the lesson model.");
    }

    return {
      lessons,
      generatedAt: new Date().toISOString(),
    };
  }
}
