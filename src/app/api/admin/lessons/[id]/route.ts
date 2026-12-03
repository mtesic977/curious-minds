import { NextResponse } from "next/server";
import { updateAdminLesson } from "@/features/admin/admin-lesson-service";
import { requireAdminApiSession } from "@/features/admin/require-admin";
import { validateLessonDraft } from "@/features/lessons/types";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authorization = await requireAdminApiSession();
  if (authorization.response) return authorization.response;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  try {
    const validation = validateLessonDraft(await request.json());
    if (!validation.valid) {
      return NextResponse.json({ errors: validation.errors }, { status: 422 });
    }

    const lesson = await updateAdminLesson(id, validation.lesson, authorization.session.user.id);
    return lesson
      ? NextResponse.json({ lesson })
      : NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    console.error("Failed to update lesson:", error);
    return NextResponse.json({ error: "Unable to update lesson." }, { status: 503 });
  }
}
