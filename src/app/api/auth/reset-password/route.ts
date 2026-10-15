import { NextRequest, NextResponse } from "next/server";
import { userService, normalizeEmail } from "@/services/user-service";
import { otpService } from "@/services/otp-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, otpCode, newPassword } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!otpCode || !otpCode.trim()) {
      return NextResponse.json(
        { success: false, message: "Please provide the 6-digit verification OTP code." },
        { status: 400 }
      );
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const normEmail = normalizeEmail(email);
    const userWithHash = await userService.getUserByIdentifier(normEmail);

    if (!userWithHash) {
      return NextResponse.json(
        { success: false, message: "No account found with this email address." },
        { status: 404 }
      );
    }

    // Verify OTP
    const verifyResult = await otpService.verifyOtp(normEmail, otpCode.trim());
    if (!verifyResult.success) {
      return NextResponse.json(
        { success: false, message: verifyResult.message || "Invalid or expired OTP." },
        { status: 400 }
      );
    }

    // Update password
    const updated = await userService.updatePassword(userWithHash.id, newPassword.trim());
    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Failed to update password. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset successful! You can now log in with your new password.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
