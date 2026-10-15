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
    const { name, phone, email, defaultAddress, newPassword } = body;

    if (newPassword && newPassword.length >= 6) {
      await userService.updatePassword(userId, newPassword);
    }

    const updated = await userService.updateUser(userId, {
      name,
      phone,
      email,
      defaultAddress,
    });

    return NextResponse.json({ success: true, message: "Profile information successfully updated!", user: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
