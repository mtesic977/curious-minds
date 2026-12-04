import { NextResponse } from "next/server";
import { lessonService } from "@/features/lessons/services/lesson-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await lessonService.getLessons();
    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Failed to retrieve lessons:", error);
    return NextResponse.json(
      { error: "Lessons are temporarily unavailable." },
      { status: 503 },
    );
  }
}
