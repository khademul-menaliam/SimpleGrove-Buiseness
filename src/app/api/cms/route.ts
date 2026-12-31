import { NextResponse } from "next/server";
import { cmsService } from "@/services/cms-service";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const data = await cmsService.getCmsData();
    return NextResponse.json(
      { success: true, data },
      {
        headers: {
          "Cache-Control": "no-store, must-revalidate",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
