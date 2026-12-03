import { NextResponse } from "next/server";
import { lessonService } from "@/features/lessons/services/lesson-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await lessonService.getLessons();
    return NextResponse.json({
      status: "ok",
      service: "curious-minds",
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "unavailable",
        service: "curious-minds",
      },
      { status: 503 },
    );
  }
}
