import { cookies } from "next/headers";
import { createMobileToken } from "@/features/auth/mobile-session";
import { getDatabasePool } from "@/lib/database";
import { NextResponse } from "next/server";

type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string | null;
  email: string | null;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("curious-mobile-oauth-state")?.value;
  const redirect = cookieStore.get("curious-mobile-oauth-redirect")?.value
    ?? "curiousminds://auth/callback";
  cookieStore.delete("curious-mobile-oauth-state");
  cookieStore.delete("curious-mobile-oauth-redirect");

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${redirect}?error=invalid_state`);
  }

  try {
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.AUTH_GITHUB_ID,
        client_secret: process.env.AUTH_GITHUB_SECRET,
        code,
      }),
    });
    const tokenPayload = await tokenResponse.json() as { access_token?: string };
    if (!tokenResponse.ok || !tokenPayload.access_token) throw new Error("Token exchange failed.");

    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenPayload.access_token}`,
      },
    });
    const githubUser = await userResponse.json() as GitHubUser;
    if (!userResponse.ok || !githubUser.id) throw new Error("GitHub profile failed.");

    let email = githubUser.email;
    if (!email) {
      const emailsResponse = await fetch("https://api.github.com/user/emails", {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${tokenPayload.access_token}`,
        },
      });
      const emails = await emailsResponse.json() as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      email = emails.find((item) => item.primary && item.verified)?.email ?? null;
    }

    const pool = getDatabasePool();
    const client = await pool.connect();
    const sessionToken = createMobileToken();
    const displayName = githubUser.name ?? githubUser.login;

    try {
      await client.query("BEGIN");
      const linkedUser = await client.query<{ userId: string }>(`
        SELECT "userId"
        FROM accounts
        WHERE provider = 'github' AND "providerAccountId" = $1
        LIMIT 1
      `, [String(githubUser.id)]);

      let userId = linkedUser.rows[0]?.userId;
      if (!userId && email) {
        const existingUser = await client.query<{ id: string }>(
          "SELECT id FROM users WHERE lower(email) = lower($1) LIMIT 1",
          [email],
        );
        userId = existingUser.rows[0]?.id;
      }

      if (!userId) {
        const createdUser = await client.query<{ id: string }>(`
          INSERT INTO users (name, email, "emailVerified", image)
          VALUES ($1, $2, $3, $4)
          RETURNING id
        `, [displayName, email, email ? new Date() : null, githubUser.avatar_url]);
        userId = createdUser.rows[0].id;
      } else {
        await client.query(`
          UPDATE users
          SET name = $2, email = COALESCE($3, email), image = $4
          WHERE id = $1
        `, [userId, displayName, email, githubUser.avatar_url]);
      }

      await client.query(`
        INSERT INTO accounts (
          "userId", type, provider, "providerAccountId",
          access_token, scope, token_type
        )
        VALUES ($1, 'oauth', 'github', $2, $3, 'read:user user:email', 'bearer')
        ON CONFLICT (provider, "providerAccountId") DO UPDATE
        SET access_token = EXCLUDED.access_token
      `, [userId, String(githubUser.id), tokenPayload.access_token]);

      await client.query(`
        INSERT INTO sessions ("sessionToken", "userId", expires)
        VALUES ($1, $2, now() + interval '30 days')
      `, [sessionToken, userId]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    const deepLink = new URL(redirect);
    deepLink.searchParams.set("token", sessionToken);
    deepLink.searchParams.set("name", displayName);
    return NextResponse.redirect(deepLink, 302);
  } catch (error) {
    console.error("Mobile GitHub authentication failed:", error);
    return NextResponse.redirect(`${redirect}?error=authentication_failed`);
  }
}
