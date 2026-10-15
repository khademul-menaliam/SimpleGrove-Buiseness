import { NextRequest, NextResponse } from "next/server";
import { cmsService } from "@/services/cms-service";

export async function GET(req: NextRequest) {
  try {
    const session = req.cookies.get("sg_admin_session")?.value;
    if (session !== "authenticated_admin_simplegrove") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await cmsService.getCmsData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = req.cookies.get("sg_admin_session")?.value;
    if (session !== "authenticated_admin_simplegrove") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await cmsService.updateCmsData(body);

    return NextResponse.json({
      success: true,
      message: "CMS settings saved and published successfully!",
      data: updated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = req.cookies.get("sg_admin_session")?.value;
    if (session !== "authenticated_admin_simplegrove") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resetData = await cmsService.resetToDefaults();
    return NextResponse.json({
      success: true,
      message: "CMS reset to default brand configuration.",
      data: resetData,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to reset CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
