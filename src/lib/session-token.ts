import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "program_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 90; // 90 days — single-user, own device

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return value;
}

export function signSessionToken(userId: string) {
  const hmac = createHmac("sha256", secret()).update(userId).digest("hex");
  return `${userId}.${hmac}`;
}

export function verifySessionToken(token: string): string | null {
  const [userId, hmac] = token.split(".");
  if (!userId || !hmac) return null;
  const expected = createHmac("sha256", secret()).update(userId).digest("hex");
  const a = Buffer.from(hmac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}
