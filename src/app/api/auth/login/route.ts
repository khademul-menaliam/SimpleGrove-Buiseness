import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { verifyPassword, generateToken } from "@/lib/auth-crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !identifier.trim()) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে আপনার মোবাইল নম্বর অথবা ইমেইল লিখুন।" },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে আপনার পাসওয়ার্ড লিখুন।" },
        { status: 400 }
      );
    }

    const userWithHash = await userService.getUserByIdentifier(identifier);

    if (!userWithHash) {
      return NextResponse.json(
        { success: false, message: "এই মোবাইল নম্বর বা ইমেইল দিয়ে কোনো অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।" },
        { status: 401 }
      );
    }

    if (userWithHash.status === "suspended") {
      return NextResponse.json(
        { success: false, message: "আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। সাপোর্টে যোগাযোগ করুন।" },
        { status: 403 }
      );
    }

    const isMatch = verifyPassword(password, userWithHash.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "ভুল পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।" },
        { status: 401 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = userWithHash;
    const token = generateToken();

    const response = NextResponse.json({
      success: true,
      message: "লগইন সফল হয়েছে!",
      user: safeUser,
      token,
    });

    response.cookies.set("sg_customer_session", JSON.stringify({ userId: safeUser.id, token }), {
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
