import { NextRequest, NextResponse } from "next/server";
import { userService, normalizeEmail, normalizePhone } from "@/services/user-service";
import { generateToken } from "@/lib/auth-crypto";
import { otpService } from "@/services/otp-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, otpCode } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, message: "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।" }, { status: 400 });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, message: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।" }, { status: 400 });
    }

    const normPhone = phone ? normalizePhone(phone) : "";
    if (phone && (!normPhone || normPhone.length < 11)) {
      return NextResponse.json({ success: false, message: "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।" }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, message: "পাসওয়ার্ড ন্যূনতম ৬ অক্ষরের হতে হবে।" }, { status: 400 });
    }

    // OTP Code is STRICTLY MANDATORY for registration
    if (!otpCode || !otpCode.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "অ্যাকাউন্ট নিবন্ধন করতে আপনার ইমেইলে পাঠানো ৬-ডিজিটের ওটিপি ভেরিফিকেশন কোডটি দিন।",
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
      return NextResponse.json({ success: false, message: result.error || "নিবন্ধন ব্যর্থ হয়েছে।" }, { status: 400 });
    }

    const token = generateToken();
    const response = NextResponse.json({
      success: true,
      message: "ইমেইল ভেরিফিকেশন ও অ্যাকাউন্ট নিবন্ধন সফল হয়েছে!",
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
