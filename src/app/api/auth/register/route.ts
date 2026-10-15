import { NextRequest, NextResponse } from "next/server";
import { userService, normalizeEmail, normalizePhone } from "@/services/user-service";
import { generateToken } from "@/lib/auth-crypto";
import { otpService } from "@/services/otp-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, otpCode } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, message: "Please provide your full name." }, { status: 400 });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, message: "Please provide a valid email address." }, { status: 400 });
    }

    const normPhone = phone ? normalizePhone(phone) : "";
    if (phone && (!normPhone || normPhone.length < 11)) {
      return NextResponse.json({ success: false, message: "Please provide a valid 11-digit mobile number." }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, message: "Password must be at least 6 characters long." }, { status: 400 });
    }

    // OTP Code is STRICTLY MANDATORY for registration
    if (!otpCode || !otpCode.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter the 6-digit OTP verification code sent to your email.",
        },
        { status: 400 }
      );
    }

    // Verify OTP code
    const otpVerify = await otpService.verifyOtp(email, otpCode);
    if (!otpVerify.success) {
      return NextResponse.json({ success: false, message: otpVerify.message }, { status: 400 });
    }

    const result = await userService.createUser({
      name: name.trim(),
      email: normalizeEmail(email),
      phone: normPhone,
      password: password.trim(),
      role: "customer",
    });

    if (result.error || !result.user) {
      return NextResponse.json({ success: false, message: result.error || "Registration failed." }, { status: 400 });
    }

    const token = generateToken();
    const response = NextResponse.json({
      success: true,
      message: "Email verification and account registration successful!",
      user: result.user,
      token,
    });

    // Store auth session cookie
    response.cookies.set("sg_customer_session", JSON.stringify({ userId: result.user.id, token }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
