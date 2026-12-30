import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cmsService } from "@/services/cms-service";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const data = await cmsService.getCmsData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch CMS";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const body = await req.json();
    const updated = await cmsService.updateCmsData(body);
    revalidatePath("/", "layout");
    revalidatePath("/");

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
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const resetData = await cmsService.resetToDefaults();
    revalidatePath("/", "layout");
    revalidatePath("/");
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
