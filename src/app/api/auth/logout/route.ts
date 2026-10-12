import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  response.cookies.set("sg_customer_session", "", { path: "/", maxAge: 0, expires: new Date(0) });
  response.cookies.set("sg_admin_session", "", { path: "/", maxAge: 0, expires: new Date(0) });
  return response;
}
