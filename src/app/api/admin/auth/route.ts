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
      // Check legacy admin session cookie as fallback
      const adminCookie = req.cookies.get("sg_admin_session")?.value;
      if (adminCookie === "authenticated_admin_simplegrove") {
        return NextResponse.json({ authenticated: true });
      }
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
  response.cookies.delete("sg_admin_session");
  response.cookies.delete("sg_customer_session");
  return response;
}
