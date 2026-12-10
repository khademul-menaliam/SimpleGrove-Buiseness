import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "sg_customer_session";
export const LEGACY_ADMIN_COOKIE_NAME = "sg_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionPayload {
  userId: string;
  role?: string;
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET (or SUPABASE_SERVICE_ROLE_KEY) must be configured in production.");
  }
  // Local development fallback only
  return "simplegrove-local-dev-session-secret-change-me";
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * Create an HMAC-SHA256 signed session token.
 */
export function createSessionToken(
  data: { userId: string; role?: string },
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    userId: data.userId,
    role: data.role,
    iat: now,
    exp: now + maxAgeSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encodedPayload, getSessionSecret());
  return `${encodedPayload}.${signature}`;
}

/**
 * Verify an HMAC-SHA256 signed session token and check expiration.
 */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return null;
  }

  try {
    const expectedSig = signPayload(encodedPayload, getSessionSecret());
    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");

    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as SessionPayload;
    if (!decoded || typeof decoded.userId !== "string" || !decoded.userId) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (typeof decoded.exp !== "number" || decoded.exp <= now) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

/**
 * Read and verify the session cookie from an incoming NextRequest.
 */
export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const raw = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

/**
 * Read and verify the session cookie from Next.js server cookies().
 */
export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

/**
 * Attach an HttpOnly signed session cookie to a NextResponse.
 */
export function setSessionCookie(response: NextResponse, data: { userId: string; role?: string }): void {
  const signedToken = createSessionToken(data);
  response.cookies.set(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

/**
 * Clear session cookies on logout.
 */
export function clearSessionCookies(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  response.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
}

