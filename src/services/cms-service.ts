import { FullCmsData } from "@/types/cms";
import { defaultCmsData } from "@/data/cms-defaults";
import { supabaseServer, isDbConfigured } from "@/lib/supabase/server";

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
    if (!isInitialized && isDbConfigured()) {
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
            ...defaultCmsData,
            ...dynamicCmsStore,
            ...result.data.value,
            heroSlides: result.data.value.heroSlides || dynamicCmsStore.heroSlides || defaultCmsData.heroSlides,
            contactPage: {
              ...defaultCmsData.contactPage,
              ...(dynamicCmsStore.contactPage || {}),
              ...(result.data.value.contactPage || {}),
            },
            deliveryPaymentPage: {
              ...defaultCmsData.deliveryPaymentPage,
              ...(dynamicCmsStore.deliveryPaymentPage || {}),
              ...(result.data.value.deliveryPaymentPage || {}),
            },
            termsPage: {
              ...defaultCmsData.termsPage,
              ...(dynamicCmsStore.termsPage || {}),
              ...(result.data.value.termsPage || {}),
            },
            privacyPage: {
              ...defaultCmsData.privacyPage,
              ...(dynamicCmsStore.privacyPage || {}),
              ...(result.data.value.privacyPage || {}),
            },
            returnRefundPage: {
              ...defaultCmsData.returnRefundPage,
              ...(dynamicCmsStore.returnRefundPage || {}),
              ...(result.data.value.returnRefundPage || {}),
            },
            siteSettings: {
              ...defaultCmsData.siteSettings,
              ...(dynamicCmsStore.siteSettings || {}),
              ...(result.data.value.siteSettings || {}),
            },
          };
        }
      } catch {
        // Fallback to memory store
      }
    }

    return {
      ...defaultCmsData,
      ...dynamicCmsStore,
      heroSlides: dynamicCmsStore.heroSlides || defaultCmsData.heroSlides,
    };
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

    if (isDbConfigured()) {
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

    if (isDbConfigured()) {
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
