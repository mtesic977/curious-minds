import "server-only";

import { NextResponse } from "next/server";
import { notFound } from "next/navigation";
import type { Session } from "next-auth";
import { isAdminSession } from "@/features/admin/authorization";
import { auth } from "@/lib/auth";

type AuthenticatedSession = Session & {
  user: Session["user"] & { id: string };
};

export async function requireAdminPageSession(): Promise<AuthenticatedSession> {
  const session = await auth();
  if (!isAdminSession(session) || !session?.user?.id) notFound();
  return session as AuthenticatedSession;
}

export async function requireAdminApiSession():
  Promise<{ session: AuthenticatedSession; response?: never } | { session?: never; response: NextResponse }> {
  const session = await auth();
  if (!isAdminSession(session) || !session?.user?.id) {
    return {
      response: NextResponse.json({ error: "Not found." }, { status: 404 }),
    };
  }

  return { session: session as AuthenticatedSession };
}
