import "server-only";

type SessionIdentity = {
  user?: {
    email?: string | null;
  } | null;
};

export function isAdminSession(session: SessionIdentity | null): boolean {
  const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return Boolean(
    session?.user?.email &&
    allowedEmails.includes(session.user.email.toLowerCase()),
  );
}
