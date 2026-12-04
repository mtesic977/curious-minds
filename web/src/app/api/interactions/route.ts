import { NextResponse } from "next/server";
import { getAnonymousSessionHash } from "@/features/lessons/server/anonymous-session";
import { lessonService } from "@/features/lessons/services/lesson-service";
import type { InteractionKind } from "@/features/lessons/types";
import { auth } from "@/lib/auth";
import { resolveMobilePrincipal } from "@/features/auth/mobile-session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const mobile = await resolveMobilePrincipal(request);
    const sessionHash = mobile?.sessionHash ?? await getAnonymousSessionHash();
    const session = await auth();
    const userId = mobile?.userId ?? session?.user?.id;
    if (userId) {
      await lessonService.migrateAnonymousInteractions(sessionHash, userId);
    }

    return NextResponse.json(await lessonService.getInteractions(sessionHash, userId), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to retrieve lesson interactions:", error);
    return NextResponse.json({ error: "Interactions are temporarily unavailable." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const payload: unknown = await request.json();
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Invalid interaction." }, { status: 400 });
    }

    const interaction = payload as Record<string, unknown>;
    const lessonId = interaction.lessonId;
    const kind = interaction.kind;
    const active = interaction.active;

    if (
      !Number.isInteger(lessonId) ||
      (kind !== "liked" && kind !== "saved") ||
      typeof active !== "boolean"
    ) {
      return NextResponse.json({ error: "Invalid interaction." }, { status: 400 });
    }

    const mobile = await resolveMobilePrincipal(request);
    const sessionHash = mobile?.sessionHash ?? await getAnonymousSessionHash();
    const session = await auth();
    const userId = mobile?.userId ?? session?.user?.id;
    if (userId) {
      await lessonService.migrateAnonymousInteractions(sessionHash, userId);
    }

    const state = await lessonService.setInteraction(
      sessionHash,
      lessonId as number,
      kind as InteractionKind,
      active,
      userId,
    );
    return NextResponse.json(state);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (
      (error instanceof Error && error.message === "Lesson not found.") ||
      (typeof error === "object" && error !== null && "code" in error && error.code === "23503")
    ) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    console.error("Failed to update lesson interaction:", error);
    return NextResponse.json({ error: "Unable to update this interaction." }, { status: 503 });
  }
}
