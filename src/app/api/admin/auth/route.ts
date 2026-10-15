import { NextRequest, NextResponse } from "next/server";

const ADMIN_PASSWORD = (process.env.ADMIN_SECRET_PASSWORD || process.env.ADMIN_PASSWORD || "simplegrove_admin_2026").trim();

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    if (password && password.trim() === ADMIN_PASSWORD) {
      const response = NextResponse.json({ success: true, message: "Authenticated successfully" });
      response.cookies.set({
        name: "sg_admin_session",
        value: "authenticated_admin_simplegrove",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
      return response;
    }

    return NextResponse.json({ success: false, message: "Invalid password. Please try again." }, { status: 401 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = req.cookies.get("sg_admin_session")?.value;
  const isAuth = session === "authenticated_admin_simplegrove";
  return NextResponse.json({ authenticated: isAuth });
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.delete("sg_admin_session");
  return response;
}
