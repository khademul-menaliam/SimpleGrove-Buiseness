import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { verifyPassword } from "@/lib/auth-crypto";
import {
  getSessionFromRequest,
  setSessionCookie,
  clearSessionCookies,
  LEGACY_ADMIN_COOKIE_NAME,
} from "@/lib/session";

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !String(identifier).trim() || !password) {
      return NextResponse.json(
        { success: false, message: "Email/phone and password are required." },
        { status: 400 }
      );
    }

    const userWithHash = await userService.getUserByIdentifier(String(identifier).trim());
    if (!userWithHash) {
      return NextResponse.json(
        { success: false, message: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const isPasswordValid = verifyPassword(String(password), userWithHash.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    if (userWithHash.role !== "admin" || userWithHash.status !== "active") {
      return NextResponse.json(
        { success: false, message: "Access denied. Administrator account required." },
        { status: 403 }
      );
    }

    const { passwordHash: _omit, ...safeUser } = userWithHash;
    void _omit;

    const response = NextResponse.json({
      success: true,
      user: safeUser,
    });
    setSessionCookie(response, { userId: safeUser.id, role: safeUser.role });
    response.cookies.delete(LEGACY_ADMIN_COOKIE_NAME);
    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Admin login failed";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  clearSessionCookies(response);
  return response;
}
