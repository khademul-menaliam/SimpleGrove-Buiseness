import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { verifyPassword, generateToken } from "@/lib/auth-crypto";

// In-memory rate limiting map for login attempts: key -> { count: number, resetAt: number }
interface LoginAttemptRecord {
  failedAttempts: number;
  resetAt: number;
}
const loginAttemptStore = new Map<string, LoginAttemptRecord>();

const MAX_FAILED_LOGINS = 5; // Max 5 failed logins
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes lockout

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !identifier.trim()) {
      return NextResponse.json(
        { success: false, message: "Please provide your mobile number or email." },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, message: "Please provide your password." },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const rateLimitKey = `${ip}:${cleanIdentifier}`;
    const now = Date.now();

    // Check failed login rate limit
    const existingAttempt = loginAttemptStore.get(rateLimitKey);
    if (existingAttempt) {
      if (now < existingAttempt.resetAt) {
        if (existingAttempt.failedAttempts >= MAX_FAILED_LOGINS) {
          const minutesRemaining = Math.ceil((existingAttempt.resetAt - now) / 60000);
          return NextResponse.json(
            {
              success: false,
              message: `Too many failed login attempts. Please try again in ${minutesRemaining} minutes.`,
            },
            { status: 429 }
          );
        }
      } else {
        // Lockout window expired, reset
        loginAttemptStore.delete(rateLimitKey);
      }
    }

    const userWithHash = await userService.getUserByIdentifier(identifier);

    if (!userWithHash) {
      // Record failed attempt
      const attempt = loginAttemptStore.get(rateLimitKey) || {
        failedAttempts: 0,
        resetAt: now + LOCKOUT_DURATION_MS,
      };
      attempt.failedAttempts += 1;
      loginAttemptStore.set(rateLimitKey, attempt);

      return NextResponse.json(
        { success: false, message: "No account found with this email or mobile number." },
        { status: 401 }
      );
    }

    if (userWithHash.status === "suspended") {
      return NextResponse.json(
        { success: false, message: "Your account has been suspended. Please contact customer support." },
        { status: 403 }
      );
    }

    const isMatch = verifyPassword(password, userWithHash.passwordHash);
    if (!isMatch) {
      // Record failed attempt
      const attempt = loginAttemptStore.get(rateLimitKey) || {
        failedAttempts: 0,
        resetAt: now + LOCKOUT_DURATION_MS,
      };
      attempt.failedAttempts += 1;
      loginAttemptStore.set(rateLimitKey, attempt);

      const remaining = MAX_FAILED_LOGINS - attempt.failedAttempts;
      return NextResponse.json(
        {
          success: false,
          message:
            remaining > 0
              ? `Incorrect password. You have ${remaining} attempts remaining before temporary lockout.`
              : "Incorrect password. Your account is temporarily locked out for 15 minutes.",
        },
        { status: 401 }
      );
    }

    // On successful login, clear failed attempt counters
    loginAttemptStore.delete(rateLimitKey);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = userWithHash;
    const token = generateToken();

    const response = NextResponse.json({
      success: true,
      message: "Login successful!",
      user: safeUser,
      token,
    });

    response.cookies.set("sg_customer_session", JSON.stringify({ userId: safeUser.id, token, role: safeUser.role }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });

    if (safeUser.role === "admin") {
      response.cookies.set("sg_admin_session", "authenticated_admin_simplegrove", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: "/",
      });
    } else {
      response.cookies.delete("sg_admin_session");
    }

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
