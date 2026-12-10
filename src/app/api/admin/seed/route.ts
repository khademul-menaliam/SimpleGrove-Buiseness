import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await verifyAdminSession(req);
  if (!auth.authenticated) {
    return unauthorizedResponse(auth.error);
  }

  return NextResponse.json({
    success: true,
    message: "Admin automated seeding is disabled. Manual database migration via SQL editor is configured.",
  });
}
