import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FullCmsData, AnnouncementBarConfig } from "@/types/cms";

/**
 * Strip heavy detail-only fields from Product objects used in list/grid views
 * (Home, Shop, Flash Sale, Category) so Server-to-Client serialization stays fast.
 */
export function serializeProductCard(product: Product): Product {
  return {
    ...product,
    shortDescription: "",
    description: "",
    careGuide: "",
    features: [],
    specifications: [],
    reviews: [],
    variants: [],
    images: product.images?.length ? [product.images[0]] : [],
  };
}

export function serializeProductCards(products: Product[]): Product[] {
  return products.map(serializeProductCard);
}

/**
 * Normalize Category DTO for navigation, carousels, and footer links.
 */
export function serializeCategory(cat: Category): Category {
  return {
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description || "",
    imageUrl: cat.imageUrl || "",
    icon: cat.icon,
    itemCount: cat.itemCount || 0,
    featured: !!cat.featured,
    showInFooter: cat.showInFooter !== false,
    status: cat.status || "active",
    subcategories: Array.isArray(cat.subcategories)
      ? cat.subcategories.map((sub) => ({
          id: sub.id,
          slug: sub.slug,
          name: sub.name,
          description: sub.description,
          itemCount: sub.itemCount,
          status: sub.status,
        }))
      : [],
  };
}

/**
 * Pick only public-facing site settings needed by Header and Footer.
 */
export function serializePublicSiteSettings(
  settings?: FullCmsData["siteSettings"] | null
) {
  if (!settings) return null;
  return {
    streetAddress: settings.streetAddress,
    city: settings.city,
    country: settings.country,
    address: settings.address,
    hotline: settings.hotline,
    whatsappNumber: settings.whatsappNumber,
    email: settings.email,
  };
}

/**
 * Pick public announcement bar config for StoreLayoutShell.
 */
export function serializeAnnouncementBar(bar?: AnnouncementBarConfig | null) {
  if (!bar) return null;
  return {
    enabled: !!bar.enabled,
    badge: bar.badge?.en || bar.badge?.bn || "",
    text: bar.text?.en || bar.text?.bn || "",
    linkText: bar.linkText?.en || bar.linkText?.bn || "",
    linkUrl: bar.linkUrl || "",
  };
}
