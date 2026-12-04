import { NextResponse } from "next/server";
import { createAdminLesson, getAdminLessons } from "@/features/admin/admin-lesson-service";
import { requireAdminApiSession } from "@/features/admin/require-admin";
import { validateLessonDraft } from "@/features/lessons/types";

export async function GET() {
  const authorization = await requireAdminApiSession();
  if (authorization.response) return authorization.response;
  return NextResponse.json({ lessons: await getAdminLessons() });
}

export async function POST(request: Request) {
  const authorization = await requireAdminApiSession();
  if (authorization.response) return authorization.response;

  try {
    const validation = validateLessonDraft(await request.json());
    if (!validation.valid) {
      return NextResponse.json({ errors: validation.errors }, { status: 422 });
    }

    return NextResponse.json(
      { lesson: await createAdminLesson(validation.lesson, authorization.session.user.id) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    console.error("Failed to create lesson:", error);
    return NextResponse.json({ error: "Unable to create lesson." }, { status: 503 });
  }
}
