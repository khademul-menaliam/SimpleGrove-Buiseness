import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json({
    success: true,
    message: "Admin automated seeding is disabled. Manual database migration via SQL editor is configured.",
  });
}
