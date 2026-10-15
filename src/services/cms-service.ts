import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * In-memory runtime store for sub-millisecond response times
 */
let dynamicCmsStore: FullCmsData = JSON.parse(JSON.stringify(defaultCmsData));
let isInitialized = false;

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

export const cmsService = {
  /**
   * Fetch current CMS data instantly from in-memory cache
   */
  async getCmsData(): Promise<FullCmsData> {
    if (!isInitialized && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co")) {
      isInitialized = true;
      try {
        const queryPromise = Promise.resolve(
          supabaseServer
            .from("site_settings")
            .select("value")
            .eq("key", "cms_configuration")
            .single()
        );

        const result: any = await withTimeout(queryPromise, 350);

        if (result && result.data && result.data.value && !result.error) {
          dynamicCmsStore = {
            ...dynamicCmsStore,
            ...result.data.value,
          };
        }
      } catch {
        // Fallback to memory store
      }
    }

    return dynamicCmsStore;
  },

  /**
   * Update full or partial CMS data
   */
  async updateCmsData(updates: Partial<FullCmsData>): Promise<FullCmsData> {
    dynamicCmsStore = {
      ...dynamicCmsStore,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co")) {
      Promise.resolve(
        supabaseServer.from("site_settings").upsert(
          {
            key: "cms_configuration",
            value: dynamicCmsStore,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        )
      ).catch(() => {});
    }

    return dynamicCmsStore;
  },

  /**
   * Reset CMS to factory defaults
   */
  async resetToDefaults(): Promise<FullCmsData> {
    dynamicCmsStore = JSON.parse(JSON.stringify(defaultCmsData));
    dynamicCmsStore.updatedAt = new Date().toISOString();

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co")) {
      Promise.resolve(
        supabaseServer.from("site_settings").upsert(
          {
            key: "cms_configuration",
            value: dynamicCmsStore,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        )
      ).catch(() => {});
    }

    return dynamicCmsStore;
  },
};
