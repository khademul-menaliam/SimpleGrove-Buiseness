import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  response.cookies.delete("sg_customer_session");
  response.cookies.delete("sg_admin_session");
  return response;
}
