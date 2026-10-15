import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { supabaseServer } from "@/lib/supabase/server";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "cfuyl8uk",
  api_key: process.env.CLOUDINARY_API_KEY || "938656752318436",
  api_secret: process.env.CLOUDINARY_API_SECRET || "HEtE_tHHnth589rpEGuYdOcHcvw",
  secure: true,
});

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  publicId?: string;
  format?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  uploadedAt: string;
}

// Initial showcase default media assets
const defaultMediaAssets: MediaAsset[] = [
  {
    id: "media-1",
    name: "Thermal Glass Baby Feeding Bottle (Hero Showcase)",
    url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
    format: "webp",
    width: 800,
    height: 800,
    uploadedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
  {
    id: "media-2",
    name: "Ergonomic Suction Baby Feeding Bowl",
    url: "https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80",
    format: "webp",
    width: 800,
    height: 800,
    uploadedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
  },
  {
    id: "media-3",
    name: "Borosilicate Tumbler with Bamboo Lid & Straw",
    url: "https://images.unsplash.com/photo-1570784332176-fdd73da66f03?auto=format&fit=crop&w=800&q=80",
    format: "webp",
    width: 800,
    height: 800,
    uploadedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "media-4",
    name: "Multi-Compartment Storage Organizer Box",
    url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    format: "webp",
    width: 800,
    height: 800,
    uploadedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
];

let inMemoryMedia: MediaAsset[] = [...defaultMediaAssets];

const isDbConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co"));

// GET all media assets
export async function GET() {
  try {
    if (isDbConfigured()) {
      const { data, error } = await supabaseServer
        .from("site_settings")
        .select("value")
        .eq("key", "media_library_history")
        .single();

      if (!error && data && Array.isArray(data.value)) {
        return NextResponse.json({ success: true, assets: data.value });
      }
    }

    return NextResponse.json({ success: true, assets: inMemoryMedia });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch media";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// POST: Add new media asset to history
export async function POST(req: NextRequest) {
  try {
    const asset: MediaAsset = await req.json();
    if (!asset.url) {
      return NextResponse.json({ success: false, message: "Asset URL is required" }, { status: 400 });
    }

    const newAsset: MediaAsset = {
      id: asset.id || `media-${Date.now()}`,
      name: asset.name || "Uploaded Image",
      url: asset.url,
      publicId: asset.publicId,
      format: asset.format || "jpg",
      width: asset.width,
      height: asset.height,
      sizeBytes: asset.sizeBytes,
      uploadedAt: asset.uploadedAt || new Date().toISOString(),
    };

    inMemoryMedia = [newAsset, ...inMemoryMedia.filter((m) => m.url !== newAsset.url)];

    if (isDbConfigured()) {
      await supabaseServer.from("site_settings").upsert(
        {
          key: "media_library_history",
          value: inMemoryMedia,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    return NextResponse.json({ success: true, asset: newAsset, assets: inMemoryMedia });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save media asset";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// DELETE: Remove media asset by ID (and delete from Cloudinary if publicId exists)
export async function DELETE(req: NextRequest) {
  try {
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

    inMemoryMedia = inMemoryMedia.filter((m) => m.id !== id && m.publicId !== publicId);

    if (isDbConfigured()) {
      await supabaseServer.from("site_settings").upsert(
        {
          key: "media_library_history",
          value: inMemoryMedia,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    return NextResponse.json({ success: true, message: "Image removed from Media Library.", assets: inMemoryMedia });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete media asset";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
