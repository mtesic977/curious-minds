import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { getDatabasePool } from "@/lib/database";

const tokenPattern = /^[A-Za-z0-9_-]{43,64}$/;

export type MobilePrincipal = {
  sessionHash: string;
  token: string;
  userId?: string;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
};

export function createMobileToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashMobileToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function readBearerToken(request: Request): string | null {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;
  const token = authorization.slice(7).trim();
  return tokenPattern.test(token) ? token : null;
}

export async function resolveMobilePrincipal(
  request: Request,
): Promise<MobilePrincipal | null> {
  const token = readBearerToken(request);
  if (!token) return null;

  const result = await getDatabasePool().query<{
    user_id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  }>(`
    SELECT u.id AS user_id, u.name, u.email, u.image
    FROM sessions s
    JOIN users u ON u.id = s."userId"
    WHERE s."sessionToken" = $1
      AND s.expires > now()
    LIMIT 1
  `, [token]);

  const user = result.rows[0];
  return {
    token,
    sessionHash: hashMobileToken(token),
    userId: user?.user_id,
    user: user
      ? {
          id: user.user_id,
          name: user.name,
          email: user.email,
          image: user.image,
        }
      : undefined,
  };
}
