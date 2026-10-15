import { NextRequest, NextResponse } from "next/server";
import { otpService } from "@/services/otp-service";
import { userService, normalizeEmail, normalizePhone } from "@/services/user-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, phone, purpose } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // For registration: check if email or phone is already taken before sending OTP
    if (purpose === "register") {
      const normEmail = normalizeEmail(email);
      const normPhone = phone ? normalizePhone(phone) : "";

      const conflict = await userService.checkConflict(normEmail, normPhone || "00000000000");
      if (conflict.emailConflict) {
        return NextResponse.json(
          { success: false, message: "This email address is already registered. Please log in instead." },
          { status: 400 }
        );
      }
      if (normPhone && conflict.phoneConflict) {
        return NextResponse.json(
          { success: false, message: "This phone number is already registered. Please log in instead." },
          { status: 400 }
        );
      }
    }

    // For password reset: verify user exists
    if (purpose === "reset_password") {
      const normEmail = normalizeEmail(email);
      const existingUser = await userService.getUserByIdentifier(normEmail);
      if (!existingUser) {
        return NextResponse.json(
          { success: false, message: "No account found with this email address." },
          { status: 404 }
        );
      }
    }

    const result = await otpService.requestOtp(email, purpose || "register");

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.message,
          cooldownRemaining: result.cooldownRemaining,
        },
        { status: 429 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      simulated: result.simulated,
      expiresInSeconds: result.expiresInSeconds,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
