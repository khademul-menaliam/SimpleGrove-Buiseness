import { supabaseServer, isDbConfigured } from "@/lib/supabase/server";
import { productService } from "./product-service";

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

let inMemoryCustomMedia: MediaAsset[] = [];
let isMediaInitialized = false;

// Helper to run promise with strict timeout
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  try {
    return await Promise.race([
      promise.then((res) => {
        clearTimeout(timer);
        return res;
      }),
      timeoutPromise,
    ]);
  } catch {
    return null;
  }
}

export const mediaService = {
  async getAllMedia(): Promise<MediaAsset[]> {
    if (!isMediaInitialized && isDbConfigured()) {
      isMediaInitialized = true;
      try {
        const queryPromise = Promise.resolve(
          supabaseServer
            .from("site_settings")
            .select("value")
            .eq("key", "media_library_history")
            .single()
        );

        const result: any = await withTimeout(queryPromise, 350);

        if (result && result.data && Array.isArray(result.data.value) && !result.error) {
          inMemoryCustomMedia = result.data.value;
        }
      } catch {
        // Fallback
      }
    }

    // 1. Gather all real catalog product images
    const allProducts = await productService.getAllProducts();
    const productAssets: MediaAsset[] = [];
    const seenUrls = new Set<string>();

    // Add custom uploaded first
    for (const asset of inMemoryCustomMedia) {
      if (asset.url && !seenUrls.has(asset.url)) {
        seenUrls.add(asset.url);
        productAssets.push(asset);
      }
    }

    // Extract all product main and gallery images
    for (const prod of allProducts) {
      if (prod.images && prod.images.length > 0) {
        prod.images.forEach((img, idx) => {
          if (img.url && !seenUrls.has(img.url)) {
            seenUrls.add(img.url);
            productAssets.push({
              id: `prod-media-${prod.id}-${idx}`,
              name: `${prod.name}${idx > 0 ? ` (Gallery ${idx + 1})` : " (Main Cover)"}`,
              url: img.url,
              format: img.url.includes(".png") ? "png" : "webp",
              uploadedAt: prod.createdAt || new Date().toISOString(),
            });
          }
        });
      }
    }

    return productAssets;
  },

  async addMedia(asset: Partial<MediaAsset> & { url: string }): Promise<MediaAsset[]> {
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

    inMemoryCustomMedia = [newAsset, ...inMemoryCustomMedia.filter((m) => m.url !== newAsset.url)];

    if (isDbConfigured()) {
      Promise.resolve(
        supabaseServer.from("site_settings").upsert(
          {
            key: "media_library_history",
            value: inMemoryCustomMedia,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        )
      ).catch(() => {});
    }

    return this.getAllMedia();
  },

  async deleteMedia(id?: string | null, publicId?: string | null): Promise<MediaAsset[]> {
    inMemoryCustomMedia = inMemoryCustomMedia.filter((m) => m.id !== id && m.publicId !== publicId);

    if (isDbConfigured()) {
      Promise.resolve(
        supabaseServer.from("site_settings").upsert(
          {
            key: "media_library_history",
            value: inMemoryCustomMedia,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        )
      ).catch(() => {});
    }

    return this.getAllMedia();
  },
};
