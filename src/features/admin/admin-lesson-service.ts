import "server-only";

import { getDatabasePool } from "@/lib/database";
import type { LessonDraft } from "@/features/lessons/types";

type AdminLessonRow = {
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
  status: "draft" | "published";
};

function mapRow(row: AdminLessonRow): LessonDraft {
  return {
    id: Number(row.id),
    category: row.category as LessonDraft["category"],
    readTime: row.read_time,
    title: row.title,
    summary: row.summary,
    takeaway: row.takeaway,
    source: row.source,
    sourceUrl: row.source_url,
    accent: row.accent,
    illustration: row.illustration as LessonDraft["illustration"],
    status: row.status,
  };
}

export async function getAdminLessons(): Promise<LessonDraft[]> {
  const result = await getDatabasePool().query<AdminLessonRow>(`
    SELECT id, category, read_time, title, summary, takeaway, source,
           source_url, accent, illustration, status
    FROM lessons
    ORDER BY status ASC, updated_at DESC, id DESC
  `);
  return result.rows.map(mapRow);
}

export async function createAdminLesson(lesson: LessonDraft, userId: string): Promise<LessonDraft> {
  const result = await getDatabasePool().query<AdminLessonRow>(`
    INSERT INTO lessons (
      category, read_time, title, summary, takeaway, source, source_url,
      accent, illustration, status, published_at, created_by, updated_by
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::varchar,
      CASE WHEN $10::varchar = 'published' THEN now() ELSE NULL END,
      $11, $11
    )
    RETURNING id, category, read_time, title, summary, takeaway, source,
              source_url, accent, illustration, status
  `, [
    lesson.category, lesson.readTime, lesson.title, lesson.summary,
    lesson.takeaway, lesson.source, lesson.sourceUrl, lesson.accent,
    lesson.illustration, lesson.status, userId,
  ]);
  return mapRow(result.rows[0]);
}

export async function updateAdminLesson(
  id: number,
  lesson: LessonDraft,
  userId: string,
): Promise<LessonDraft | null> {
  const result = await getDatabasePool().query<AdminLessonRow>(`
    UPDATE lessons
    SET category = $2,
        read_time = $3,
        title = $4,
        summary = $5,
        takeaway = $6,
        source = $7,
        source_url = $8,
        accent = $9,
        illustration = $10,
        status = $11::varchar,
        published_at = CASE
          WHEN $11::varchar = 'published' AND published_at IS NULL THEN now()
          WHEN $11::varchar = 'draft' THEN NULL
          ELSE published_at
        END,
        updated_by = $12,
        updated_at = now()
    WHERE id = $1
    RETURNING id, category, read_time, title, summary, takeaway, source,
              source_url, accent, illustration, status
  `, [
    id, lesson.category, lesson.readTime, lesson.title, lesson.summary,
    lesson.takeaway, lesson.source, lesson.sourceUrl, lesson.accent,
    lesson.illustration, lesson.status, userId,
  ]);
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}
