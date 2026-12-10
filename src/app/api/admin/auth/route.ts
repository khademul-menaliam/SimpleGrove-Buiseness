import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { getSessionFromRequest, clearSessionCookies } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ authenticated: false, message: "No active user session." });
    }

    const user = await userService.getUserById(session.userId);
    if (!user || user.role !== "admin" || user.status !== "active") {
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
  clearSessionCookies(response);
  return response;
}
