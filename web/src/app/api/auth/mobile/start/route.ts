import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.COOKIE_SECURE === "true",
  path: "/",
  maxAge: 600,
};

export async function GET(request: Request) {
  const clientId = process.env.AUTH_GITHUB_ID;
  const authUrl = process.env.AUTH_URL;
  if (!clientId || !authUrl) {
    return NextResponse.json({ error: "GitHub authentication is not configured." }, { status: 503 });
  }

  const state = randomBytes(24).toString("base64url");
  const requestedRedirect = new URL(request.url).searchParams.get("redirect_uri");
  const redirect = requestedRedirect ?? "curiousminds://auth/callback";
  const redirectProtocol = new URL(redirect).protocol;
  if (!["curiousminds:", "exp:", "exps:"].includes(redirectProtocol)) {
    return NextResponse.json({ error: "Invalid mobile redirect URI." }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set("curious-mobile-oauth-state", state, cookieOptions);
  cookieStore.set("curious-mobile-oauth-redirect", redirect, cookieOptions);

  const authorizationUrl = new URL("https://github.com/login/oauth/authorize");
  authorizationUrl.searchParams.set("client_id", clientId);
  authorizationUrl.searchParams.set("redirect_uri", `${authUrl}/api/auth/mobile/callback`);
  authorizationUrl.searchParams.set("scope", "read:user user:email");
  authorizationUrl.searchParams.set("state", state);

  return NextResponse.redirect(authorizationUrl, 302);
}
