import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";

export async function GET(req: NextRequest) {
  try {
    let userId = req.headers.get("x-user-id");

    if (!userId) {
      const cookie = req.cookies.get("sg_customer_session")?.value;
      if (cookie) {
        try {
          const parsed = JSON.parse(cookie);
          userId = parsed.userId;
        } catch {
          // ignore
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    const user = await userService.getUserById(userId);
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({ authenticated: true, user });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ authenticated: false, error: message }, { status: 500 });
  }
}

// In-memory rate limiting and attempt tracker for password changes (max 3 attempts per user)
interface PasswordAttemptState {
  count: number;
  lockedUntil: number;
}
const passwordAttempts = new Map<string, PasswordAttemptState>();

export async function PUT(req: NextRequest) {
  try {
    let userId = req.headers.get("x-user-id");

    if (!userId) {
      const cookie = req.cookies.get("sg_customer_session")?.value;
      if (cookie) {
        try {
          const parsed = JSON.parse(cookie);
          userId = parsed.userId;
        } catch {
          // ignore
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, email, defaultAddress, currentPassword, newPassword } = body;

    // Password change logic with 3-attempt protection
    if (newPassword && newPassword.trim()) {
      const now = Date.now();
      const attemptState = passwordAttempts.get(userId) || { count: 0, lockedUntil: 0 };

      // Check if locked out
      if (attemptState.lockedUntil > now) {
        const remainingMinutes = Math.ceil((attemptState.lockedUntil - now) / 60000);
        return NextResponse.json(
          {
            success: false,
            isLocked: true,
            message: `Account security lockout: Too many failed password attempts. Please try again in ${remainingMinutes} minute(s).`,
          },
          { status: 429 }
        );
      }

      // If previous lock expired, reset count
      if (attemptState.lockedUntil > 0 && attemptState.lockedUntil <= now) {
        attemptState.count = 0;
        attemptState.lockedUntil = 0;
      }

      if (!currentPassword || !currentPassword.trim()) {
        return NextResponse.json(
          {
            success: false,
            message: "Current password is required to change your password.",
          },
          { status: 400 }
        );
      }

      // Verify current password
      const isCurrentValid = await userService.verifyUserPassword(userId, currentPassword.trim());

      if (!isCurrentValid) {
        attemptState.count += 1;
        const remaining = Math.max(0, 3 - attemptState.count);

        if (attemptState.count >= 3) {
          attemptState.lockedUntil = now + 5 * 60 * 1000; // 5 minutes cooldown
          passwordAttempts.set(userId, attemptState);
          return NextResponse.json(
            {
              success: false,
              isLocked: true,
              remainingAttempts: 0,
              message: "Maximum 3 failed attempts reached. Password change is locked for 5 minutes for your security.",
            },
            { status: 429 }
          );
        }

        passwordAttempts.set(userId, attemptState);
        return NextResponse.json(
          {
            success: false,
            remainingAttempts: remaining,
            message: `Incorrect current password. You have ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
          },
          { status: 400 }
        );
      }

      // Validate new password strength
      const cleanNewPassword = newPassword.trim();
      const hasMinLength = cleanNewPassword.length >= 6;
      const hasLetter = /[a-zA-Z]/.test(cleanNewPassword);
      const hasNumber = /[0-9]/.test(cleanNewPassword);

      if (!hasMinLength || !hasLetter || !hasNumber) {
        return NextResponse.json(
          {
            success: false,
            message: "New password must be strong: at least 6 characters and contain both letters and numbers.",
          },
          { status: 400 }
        );
      }

      if (cleanNewPassword === currentPassword.trim()) {
        return NextResponse.json(
          {
            success: false,
            message: "New password cannot be the same as your current password.",
          },
          { status: 400 }
        );
      }

      // Successfully verified & valid: reset attempts and update password
      passwordAttempts.delete(userId);
      await userService.updatePassword(userId, cleanNewPassword);
    }

    const updated = await userService.updateUser(userId, {
      name,
      phone,
      email,
      defaultAddress,
    });

    return NextResponse.json({
      success: true,
      message: newPassword ? "Profile and password updated successfully!" : "Profile details saved successfully!",
      user: updated,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
