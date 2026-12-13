import "server-only";

import type { Pool } from "pg";
import { getDatabasePool } from "@/lib/database";
import type {
  InteractionKind,
  InteractionState,
  LessonResponse,
} from "@/features/lessons/types";
import { isLesson } from "@/features/lessons/types";
import type { LessonService } from "@/features/lessons/services/lesson-service";
import { variedLessonOrder } from "@/features/lessons/services/lesson-order";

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

  constructor() {
    this.pool = getDatabasePool();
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
      WHERE status = 'published'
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
      lessons: variedLessonOrder(lessons),
      generatedAt: new Date().toISOString(),
    };
  }

  async getInteractions(sessionHash: string, userId?: string): Promise<InteractionState> {
    if (userId) {
      const result = await this.pool.query<{
        lesson_id: number;
        liked: boolean;
        saved: boolean;
      }>(`
        SELECT lesson_id, liked, saved
        FROM user_lesson_interactions
        WHERE "userId" = $1
          AND (liked = true OR saved = true)
      `, [userId]);

      return {
        likedLessonIds: result.rows.filter((row) => row.liked).map((row) => Number(row.lesson_id)),
        savedLessonIds: result.rows.filter((row) => row.saved).map((row) => Number(row.lesson_id)),
      };
    }

    const result = await this.pool.query<{
      lesson_id: number;
      liked: boolean;
      saved: boolean;
    }>(`
      SELECT lesson_id, liked, saved
      FROM lesson_interactions
      WHERE session_hash = $1
        AND (liked = true OR saved = true)
    `, [sessionHash]);

    return {
      likedLessonIds: result.rows.filter((row) => row.liked).map((row) => Number(row.lesson_id)),
      savedLessonIds: result.rows.filter((row) => row.saved).map((row) => Number(row.lesson_id)),
    };
  }

  async setInteraction(
    sessionHash: string,
    lessonId: number,
    kind: InteractionKind,
    active: boolean,
    userId?: string,
  ): Promise<InteractionState> {
    if (userId) {
      await this.pool.query(`
        INSERT INTO user_lesson_interactions ("userId", lesson_id, liked, saved)
        VALUES (
          $1,
          $2,
          CASE WHEN $3 = 'liked' THEN $4 ELSE false END,
          CASE WHEN $3 = 'saved' THEN $4 ELSE false END
        )
        ON CONFLICT ("userId", lesson_id)
        DO UPDATE SET
          liked = CASE WHEN $3 = 'liked' THEN $4 ELSE user_lesson_interactions.liked END,
          saved = CASE WHEN $3 = 'saved' THEN $4 ELSE user_lesson_interactions.saved END,
          updated_at = now()
      `, [userId, lessonId, kind, active]);

      return this.getInteractions(sessionHash, userId);
    }

    await this.pool.query(`
      INSERT INTO lesson_interactions (session_hash, lesson_id, liked, saved)
      VALUES (
        $1,
        $2,
        CASE WHEN $3 = 'liked' THEN $4 ELSE false END,
        CASE WHEN $3 = 'saved' THEN $4 ELSE false END
      )
      ON CONFLICT (session_hash, lesson_id)
      DO UPDATE SET
        liked = CASE
          WHEN $3 = 'liked' THEN EXCLUDED.liked
          ELSE lesson_interactions.liked
        END,
        saved = CASE
          WHEN $3 = 'saved' THEN EXCLUDED.saved
          ELSE lesson_interactions.saved
        END,
        updated_at = now()
    `, [sessionHash, lessonId, kind, active]);

    return this.getInteractions(sessionHash);
  }

  async migrateAnonymousInteractions(sessionHash: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(`
        INSERT INTO user_lesson_interactions ("userId", lesson_id, liked, saved)
        SELECT $2, lesson_id, liked, saved
        FROM lesson_interactions
        WHERE session_hash = $1
          AND (liked = true OR saved = true)
        ON CONFLICT ("userId", lesson_id)
        DO UPDATE SET
          liked = user_lesson_interactions.liked OR EXCLUDED.liked,
          saved = user_lesson_interactions.saved OR EXCLUDED.saved,
          updated_at = now()
      `, [sessionHash, userId]);
      await client.query("DELETE FROM lesson_interactions WHERE session_hash = $1", [sessionHash]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
