import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { mediaService, MediaAsset } from "@/services/media-service";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "cfuyl8uk",
  api_key: process.env.CLOUDINARY_API_KEY || "938656752318436",
  api_secret: process.env.CLOUDINARY_API_SECRET || "HEtE_tHHnth589rpEGuYdOcHcvw",
  secure: true,
});

export type { MediaAsset };

// GET all media assets instantly
export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const assets = await mediaService.getAllMedia();
    return NextResponse.json({ success: true, assets });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch media";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// POST: Add new media asset to history
export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const asset = await req.json();
    if (!asset.url) {
      return NextResponse.json({ success: false, message: "Asset URL is required" }, { status: 400 });
    }

    const updatedList = await mediaService.addMedia(asset);
    return NextResponse.json({ success: true, asset, assets: updatedList });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save media asset";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// DELETE: Remove media asset by ID (and delete from Cloudinary if publicId exists)
export async function DELETE(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const publicId = searchParams.get("publicId");

    if (!id && !publicId) {
      return NextResponse.json({ success: false, message: "ID or publicId is required" }, { status: 400 });
    }

    // Delete from Cloudinary CDN if publicId is provided
    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.warn("Cloudinary destroy warning:", cloudErr);
      }
    }

    const updatedList = await mediaService.deleteMedia(id, publicId);
    return NextResponse.json({ success: true, message: "Image removed from Media Library.", assets: updatedList });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete media asset";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
