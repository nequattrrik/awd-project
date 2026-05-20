import { Context } from "@oak/oak";

type SessionData = {
  userId: number;
  username: string;
  role: "admin" | "student";
};

const sessions = new Map<string, SessionData>();

function generateSessionId(): string {
  return crypto.randomUUID();
}

export function createSession(ctx: Context, data: SessionData) {
  const sessionId = generateSessionId();
  sessions.set(sessionId, data);

  ctx.cookies.set("session_id", sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession(ctx: Context): Promise<SessionData | null> {
  const sessionId = await ctx.cookies.get("session_id");
  if (!sessionId) return null;
  return sessions.get(sessionId) ?? null;
}

export async function destroySession(ctx: Context) {
  const sessionId = await ctx.cookies.get("session_id");
  if (sessionId) sessions.delete(sessionId);

  ctx.cookies.set("session_id", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}