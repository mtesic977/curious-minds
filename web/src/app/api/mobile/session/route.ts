import { NextResponse } from "next/server";
import {
  createMobileToken,
  resolveMobilePrincipal,
} from "@/features/auth/mobile-session";
import { getDatabasePool } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json({ token: createMobileToken() });
}

export async function GET(request: Request) {
  const principal = await resolveMobilePrincipal(request);
  if (!principal) {
    return NextResponse.json({ error: "A mobile session token is required." }, { status: 401 });
  }

  return NextResponse.json({ user: principal.user ?? null });
}

export async function DELETE(request: Request) {
  const principal = await resolveMobilePrincipal(request);
  if (!principal) {
    return NextResponse.json({ error: "A mobile session token is required." }, { status: 401 });
  }

  if (principal.userId) {
    await getDatabasePool().query(
      `DELETE FROM sessions WHERE "sessionToken" = $1`,
      [principal.token],
    );
  }

  return NextResponse.json({ ok: true });
}
