import { NextRequest, NextResponse } from "next/server";
import { otpService } from "@/services/otp-service";
import { userService, normalizeEmail, normalizePhone } from "@/services/user-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, phone, purpose } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।" },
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
          { success: false, message: "এই ইমেইল ঠিকানাটি ইতোমধ্যে নিবন্ধিত। অনুগ্রহ করে লগইন করুন।" },
          { status: 400 }
        );
      }
      if (normPhone && conflict.phoneConflict) {
        return NextResponse.json(
          { success: false, message: "এই ফোন নম্বরটি ইতোমধ্যে নিবন্ধিত। অনুগ্রহ করে লগইন করুন।" },
          { status: 400 }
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
