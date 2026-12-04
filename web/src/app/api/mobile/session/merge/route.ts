import { hashMobileToken, resolveMobilePrincipal } from "@/features/auth/mobile-session";
import { lessonService } from "@/features/lessons/services/lesson-service";
import { NextResponse } from "next/server";

const tokenPattern = /^[A-Za-z0-9_-]{43,64}$/;

export async function POST(request: Request) {
  const principal = await resolveMobilePrincipal(request);
  if (!principal?.userId) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  const anonymousToken = request.headers.get("x-anonymous-token")?.trim();
  if (!anonymousToken || !tokenPattern.test(anonymousToken)) {
    return NextResponse.json({ error: "An anonymous token is required." }, { status: 400 });
  }

  await lessonService.migrateAnonymousInteractions(
    hashMobileToken(anonymousToken),
    principal.userId,
  );

  return NextResponse.json(await lessonService.getInteractions(
    principal.sessionHash,
    principal.userId,
  ));
}
