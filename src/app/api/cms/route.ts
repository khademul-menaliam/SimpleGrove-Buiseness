import { NextResponse } from "next/server";
import { cmsService } from "@/services/cms-service";

export async function GET() {
  try {
    const data = await cmsService.getCmsData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
