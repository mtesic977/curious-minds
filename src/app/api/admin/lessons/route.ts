import { NextResponse } from "next/server";
import { isAdminSession } from "@/features/admin/authorization";
import { createAdminLesson, getAdminLessons } from "@/features/admin/admin-lesson-service";
import { auth } from "@/lib/auth";
import { validateLessonDraft } from "@/features/lessons/types";

export async function GET() {
  const session = await auth();
  if (!isAdminSession(session)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ lessons: await getAdminLessons() });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!isAdminSession(session) || !session?.user?.id) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  try {
    const validation = validateLessonDraft(await request.json());
    if (!validation.valid) {
      return NextResponse.json({ errors: validation.errors }, { status: 422 });
    }

    return NextResponse.json(
      { lesson: await createAdminLesson(validation.lesson, session.user.id) },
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
