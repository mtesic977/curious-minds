import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const sessionCookieName = "curious_session";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 365;

export async function getAnonymousSessionHash(): Promise<string> {
  const cookieStore = await cookies();
  let token = cookieStore.get(sessionCookieName)?.value;

  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    token = randomBytes(32).toString("base64url");
    cookieStore.set(sessionCookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      path: "/",
      maxAge: sessionMaxAgeSeconds,
    });
  }

  return createHash("sha256").update(token).digest("hex");
}
