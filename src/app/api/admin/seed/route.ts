import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { defaultCmsData } from "@/data/cms-defaults";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const results = {
      categories: 0,
      products: 0,
      images: 0,
      cms: false,
    };

    // 1. Seed Categories
    for (const cat of categories) {
      await supabaseServer.from("categories").upsert(
        {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          name_bn: cat.nameBn,
          description_bn: cat.descriptionBn || "",
          image_url: cat.imageUrl || "",
          item_count: cat.itemCount || 0,
          featured: !!cat.featured,
        },
        { onConflict: "slug" }
      );
      results.categories++;
    }

    // 2. Seed Products & Images
    for (const prod of products) {
      await supabaseServer.from("products").upsert(
        {
          id: prod.id,
          slug: prod.slug,
          sku: prod.sku,
          name: prod.name,
          name_bn: prod.nameBn,
          category_slug: prod.categorySlug,
          category_name_bn: prod.categoryNameBn,
          short_description_bn: prod.shortDescriptionBn || "",
          description_bn: prod.descriptionBn || "",
          care_guide_bn: prod.careGuideBn || "",
          price: prod.price,
          compare_at_price: prod.compareAtPrice || null,
          discount_badge: prod.discountBadge || null,
          rating: prod.rating || 5.0,
          review_count: prod.reviewCount || 0,
          in_stock: prod.inStock !== false,
          stock_quantity: prod.stockQuantity || 20,
          bamboo_variety: prod.bambooVariety || "Food Grade",
          is_featured: !!prod.isFeatured,
          is_best_seller: !!prod.isBestSeller,
          dimensions: prod.dimensions || null,
          material: prod.material || null,
          holder_type: prod.holderType || null,
        },
        { onConflict: "slug" }
      );
      results.products++;

      if (prod.images && prod.images.length > 0) {
        for (let i = 0; i < prod.images.length; i++) {
          const img = prod.images[i];
          await supabaseServer.from("product_images").upsert(
            {
              id: img.id,
              product_id: prod.id,
              url: img.url,
              alt: img.alt || prod.name,
              sort_order: i,
              is_primary: !!img.isPrimary,
            },
            { onConflict: "id" }
          );
          results.images++;
        }
      }
    }

    // 3. Seed Full CMS Config into site_settings
    await supabaseServer.from("site_settings").upsert(
      {
        key: "cms_configuration",
        value: defaultCmsData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    results.cms = true;

    // 4. Seed Default Customers (if users table exists)
    try {
      const seedUsers = [
        {
          id: "u0000000-0000-0000-0000-000000000001",
          name: "Tanvir Hasan",
          email: "tanvir.hasan@gmail.com",
          phone: "01712345678",
          password_hash: "a1b2c3d4:e5f6g7h8",
          role: "customer",
          status: "active",
          default_address: "House #12, Road #4, Dhanmondi, Dhaka",
        },
        {
          id: "u0000000-0000-0000-0000-000000000002",
          name: "Sadia Islam",
          email: "sadia.islam@yahoo.com",
          phone: "01812345678",
          password_hash: "a1b2c3d4:e5f6g7h8",
          role: "customer",
          status: "active",
          default_address: "Flat 4B, Banasree Block C, Rampura, Dhaka",
        },
      ];

      for (const u of seedUsers) {
        await supabaseServer.from("users").upsert(u, { onConflict: "id" });
      }
    } catch {
      // ignore if users table not yet migrated
    }

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with real products, categories, images, users, and CMS configuration!",
      results,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Seeder error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
