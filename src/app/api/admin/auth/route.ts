import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";

export async function GET(req: NextRequest) {
  try {
    let userId: string | null = null;
    const cookie = req.cookies.get("sg_customer_session")?.value;
    if (cookie) {
      try {
        const parsed = JSON.parse(cookie);
        userId = parsed.userId;
      } catch {
        // ignore
      }
    }

    if (!userId) {
      return NextResponse.json({ authenticated: false, message: "No active user session." });
    }

    const user = await userService.getUserById(userId);
    if (!user || user.role !== "admin" || user.status === "suspended") {
      return NextResponse.json({
        authenticated: false,
        message: user ? "Your account does not have administrator privileges." : "User not found.",
      });
    }

    return NextResponse.json({ authenticated: true, user });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Authentication check failed";
    return NextResponse.json({ authenticated: false, message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set("sg_admin_session", "", { path: "/", maxAge: 0, expires: new Date(0) });
  response.cookies.set("sg_customer_session", "", { path: "/", maxAge: 0, expires: new Date(0) });
  return response;
}
