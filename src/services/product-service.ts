import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { products as fallbackProducts } from "@/data/products";
import { affiliateProducts } from "@/data/affiliate-products";
import { categories as fallbackCategories } from "@/data/categories";
import { supabaseServer, isDbConfigured } from "@/lib/supabase/server";

// In-memory cache for instant zero-latency responses
let cachedAllProducts: Product[] = [...fallbackProducts];
let cachedCategories: Category[] = [...fallbackCategories];
let lastDbProductsSync = 0;
let lastDbCategoriesSync = 0;
const DB_CACHE_TTL_MS = 30_000;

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

async function getLiveProducts(): Promise<Product[]> {
  if (!isDbConfigured()) {
    return cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts;
  }
  const now = Date.now();
  if (now - lastDbProductsSync < DB_CACHE_TTL_MS && lastDbProductsSync > 0) {
    return cachedAllProducts;
  }
  try {
    const queryPromise = Promise.resolve(
      supabaseServer
        .from("products")
        .select("*, product_images(*), product_variants(*)")
        .order("created_at", { ascending: false })
    );
    const res = (await withTimeout(queryPromise, 2500)) as {
      data?: Record<string, unknown>[] | null;
      error?: unknown;
    } | null;
    if (res && !res.error && Array.isArray(res.data)) {
      cachedAllProducts = res.data.map((row) =>
        mapDbRowToProduct(
          row,
          (row.product_images as Record<string, unknown>[]) || [],
          (row.product_variants as Record<string, unknown>[]) || []
        )
      );
      lastDbProductsSync = now;
      return cachedAllProducts;
    }
  } catch (err) {
    console.error("Database query failed in getLiveProducts:", err);
  }
  return lastDbProductsSync > 0 ? cachedAllProducts : [];
}

async function getLiveCategories(): Promise<Category[]> {
  if (!isDbConfigured()) {
    return cachedCategories.length > 0 ? cachedCategories : fallbackCategories;
  }
  const now = Date.now();
  if (now - lastDbCategoriesSync < DB_CACHE_TTL_MS && lastDbCategoriesSync > 0) {
    return cachedCategories;
  }
  try {
    const queryPromise = Promise.resolve(
      supabaseServer
        .from("categories")
        .select("*")
        .order("name", { ascending: true })
    );
    const res = (await withTimeout(queryPromise, 2500)) as {
      data?: Record<string, unknown>[] | null;
      error?: unknown;
    } | null;
    if (res && !res.error && Array.isArray(res.data)) {
      cachedCategories = res.data.map((row) => ({
        id: String(row.id ?? ""),
        slug: String(row.slug ?? ""),
        name: String(row.name ?? ""),
        description: String(row.description ?? ""),
        imageUrl: String(row.image_url ?? row.imageUrl ?? ""),
        icon: String(row.icon ?? "category"),
        itemCount: Number(row.item_count || 0),
        featured: !!row.featured,
        showInFooter: row.show_in_footer !== false,
        status: (row.status as "active" | "inactive") || "active",
        subcategories: Array.isArray(row.subcategories) ? row.subcategories : [],
      }));
      lastDbCategoriesSync = now;
      return cachedCategories;
    }
  } catch (err) {
    console.error("Database query failed in getLiveCategories:", err);
  }
  return lastDbCategoriesSync > 0 ? cachedCategories : [];
}

// Format database row to Product interface
function mapDbRowToProduct(row: any, images: any[] = [], variants: any[] = []): Product {
  const productImages = images && images.length > 0
    ? images.map((img: any) => ({
        id: img.id,
        url: img.url,
        alt: img.alt || row.name,
        isPrimary: !!img.is_primary,
      }))
    : [
        {
          id: `img-${row.id}`,
          url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
          alt: row.name,
          isPrimary: true,
        },
      ];

  const regularPrice = Number(row.regular_price ?? row.price ?? 0);
  const salePrice = row.sale_price ? Number(row.sale_price) : undefined;
  const activePrice = salePrice && salePrice > 0 && salePrice < regularPrice ? salePrice : regularPrice;
  const compareAtPrice = salePrice && salePrice > 0 && salePrice < regularPrice ? regularPrice : (row.compare_at_price ? Number(row.compare_at_price) : undefined);

  const productVariants = variants && variants.length > 0
    ? variants.map((v: any) => ({
        id: v.id,
        productId: v.product_id || row.id,
        sku: v.sku,
        name: v.name,
        // If variant regularPrice is not specified, inherit the main product price
        regularPrice: v.regular_price ? Number(v.regular_price) : regularPrice,
        salePrice: v.sale_price ? Number(v.sale_price) : salePrice,
        stockQuantity: Number(v.stock_quantity) || 0,
        imageUrl: v.image_url || undefined,
        options: v.options || {},
        isActive: v.is_active !== false,
      }))
    : [];

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    categoryId: row.category_id || undefined,
    categorySlug: row.category?.slug || row.category_slug || "baby-care",
    categoryName: row.category?.name || row.category_name || "Category",
    subcategoryId: row.subcategory_id || undefined,
    subCategorySlug: row.subcategory?.slug || row.subcategory_slug || row.sub_category_slug || undefined,
    subCategoryName: row.subcategory?.name || row.subcategory_name || row.sub_category_name || undefined,
    shortDescription: row.short_description || "",
    description: row.description || "",
    careGuide: row.care_guide || "",
    regularPrice,
    salePrice,
    price: activePrice,
    compareAtPrice,
    flashSalePrice: row.flash_sale_price ? Number(row.flash_sale_price) : undefined,
    clearancePrice: row.clearance_price ? Number(row.clearance_price) : undefined,
    discountBadge: row.discount_badge || undefined,
    flashSaleEndsAt: row.flash_sale_ends_at || undefined,
    rating: row.rating ? Number(row.rating) : 5.0,
    reviewCount: row.review_count ? Number(row.review_count) : 0,
    isActive: row.is_active !== false,
    inStock: row.in_stock !== false,
    stockQuantity: row.stock_quantity ? Number(row.stock_quantity) : 0,
    hasVariants: !!row.has_variants,
    options: row.options || [],
    variants: productVariants,
    isFeatured: !!row.is_featured,
    isBestSeller: !!row.is_best_seller,
    isFlashSale: !!row.is_flash_sale,
    isCombo: !!row.is_combo,
    isClearance: !!row.is_clearance,
    isAffiliate: !!row.is_affiliate,
    affiliateUrl: row.affiliate_url || undefined,
    affiliatePartner: row.affiliate_partner || undefined,
    affiliateButtonText: row.affiliate_button_text || undefined,
    dimensions: row.dimensions || undefined,
    material: row.material || undefined,
    holderType: row.holder_type || undefined,
    images: productImages,
    features: row.features && Array.isArray(row.features) && row.features.length > 0
      ? row.features
      : [
          "100% Premium & Safe Material",
          "High Quality Finishing & Long-lasting Durability",
          "BPA-Free & Certified Food-Safe",
        ],
    specifications: row.specifications && Array.isArray(row.specifications) ? row.specifications : [],
    reviews: [],
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export const productService = {
  /**
   * Fetch all products with instant in-memory filtering and zero latency
   */
  async getAllProducts(filters?: {
    category?: string;
    subCategory?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    includeInactive?: boolean;
    sort?: string;
    search?: string;
  }): Promise<Product[]> {
    let list = [...(await getLiveProducts())];

    if (!filters?.includeInactive) {
      list = list.filter((p) => p.isActive !== false);
    }

    if (filters?.category && filters.category !== "all") {
      list = list.filter(
        (p) =>
          p.categorySlug.toLowerCase() === filters.category?.toLowerCase() ||
          (filters.category === "smart-living" && p.categorySlug === "trending") ||
          (filters.category === "trending" && p.categorySlug === "smart-living")
      );
    }

    if (filters?.subCategory && filters.subCategory !== "all") {
      list = list.filter(
        (p) => p.subCategorySlug?.toLowerCase() === filters.subCategory?.toLowerCase()
      );
    }

    if (filters?.inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    if (filters?.minPrice !== undefined) {
      list = list.filter((p) => p.price >= filters.minPrice!);
    }

    if (filters?.maxPrice !== undefined) {
      list = list.filter((p) => p.price <= filters.maxPrice!);
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (p: Product) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
          (p.subCategoryName && p.subCategoryName.toLowerCase().includes(q))
      );
    }

    if (filters?.sort) {
      if (filters.sort === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (filters.sort === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (filters.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  },

  /**
   * Get Featured Products instantly
   */
  async getFeaturedProducts(): Promise<Product[]> {
    const list = await getLiveProducts();
    return list.filter((p) => p.isActive !== false && p.isFeatured);
  },

  /**
   * Get Single Product by Slug instantly
   */
  async getProductBySlug(slug: string): Promise<Product | null> {
    const list = await getLiveProducts();
    const found = list.find((p) => p.slug === slug);
    if (found) return found;
    return isDbConfigured() ? null : affiliateProducts.find((p) => p.slug === slug) || null;
  },

  /**
   * Get Single Product by ID instantly
   */
  async getProductById(id: string): Promise<Product | null> {
    const list = await getLiveProducts();
    const found = list.find((p) => p.id === id);
    if (found) return found;
    return isDbConfigured() ? null : affiliateProducts.find((p) => p.id === id) || null;
  },

  /**
   * Get Related Products in same category instantly
   */
  async getRelatedProducts(categorySlug: string, currentProductId: string): Promise<Product[]> {
    const list = await getLiveProducts();
    return list
      .filter((p) => p.isActive !== false && p.categorySlug === categorySlug && p.id !== currentProductId)
      .slice(0, 5);
  },

  /**
   * Get all categories instantly
   */
  async getAllCategories(): Promise<Category[]> {
    return getLiveCategories();
  },

  /**
   * Create new product and insert into Database
   */
  async createProduct(newProd: Partial<Product>): Promise<Product> {
    const id = newProd.id || `prod-${Date.now()}`;
    const slug =
      newProd.slug ||
      (newProd.name || "item")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") + `-${Date.now().toString().slice(-4)}`;

    const regularPrice = Number(newProd.regularPrice || newProd.price || 990);
    const salePrice = newProd.salePrice ? Number(newProd.salePrice) : null;

    const productRecord = {
      id,
      slug,
      sku: newProd.sku || `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newProd.name || "SimpleGrove Premium Product",
      category_id: newProd.categoryId || null,
      subcategory_id: newProd.subcategoryId || null,
      short_description: newProd.shortDescription || "",
      description: newProd.description || "",
      care_guide: newProd.careGuide || "",
      regular_price: regularPrice,
      sale_price: salePrice,
      flash_sale_price: newProd.flashSalePrice ? Number(newProd.flashSalePrice) : null,
      flash_sale_ends_at: newProd.flashSaleEndsAt || null,
      clearance_price: newProd.clearancePrice ? Number(newProd.clearancePrice) : null,
      discount_badge: newProd.discountBadge || null,
      is_active: newProd.isActive !== false,
      in_stock: newProd.inStock !== false,
      stock_quantity: Number(newProd.stockQuantity) || 15,
      has_variants: !!newProd.hasVariants,
      options: newProd.options || [],
      is_featured: !!newProd.isFeatured,
      is_best_seller: !!newProd.isBestSeller,
      is_flash_sale: !!newProd.isFlashSale,
      is_combo: !!newProd.isCombo,
      is_clearance: !!newProd.isClearance,
      is_affiliate: !!newProd.isAffiliate,
      affiliate_url: newProd.affiliateUrl || null,
      affiliate_partner: newProd.affiliatePartner || null,
      affiliate_button_text: newProd.affiliateButtonText || null,
      dimensions: newProd.dimensions || null,
      material: newProd.material || null,
      holder_type: newProd.holderType || null,
      features: newProd.features || [],
      specifications: newProd.specifications || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isDbConfigured()) {
      try {
        const { error } = await supabaseServer.from("products").insert(productRecord);
        if (!error) {
          if (newProd.images && newProd.images.length > 0) {
            const imageRecords = newProd.images.map((img, idx) => ({
              id: `img-${id}-${idx}`,
              product_id: id,
              url: img.url,
              alt: img.alt || newProd.name || "Product Image",
              is_primary: idx === 0,
              sort_order: idx,
            }));
            await supabaseServer.from("product_images").insert(imageRecords);
          }

          if (newProd.hasVariants && newProd.variants && newProd.variants.length > 0) {
            const variantRecords = newProd.variants.map((v, idx) => ({
              id: v.id || `var-${id}-${idx}`,
              product_id: id,
              sku: v.sku || `${productRecord.sku}-${idx + 1}`,
              name: v.name,
              regular_price: v.regularPrice ? Number(v.regularPrice) : regularPrice,
              sale_price: v.salePrice ? Number(v.salePrice) : salePrice,
              stock_quantity: Number(v.stockQuantity) || 0,
              image_url: v.imageUrl || null,
              options: v.options || {},
              is_active: v.isActive !== false,
            }));
            await supabaseServer.from("product_variants").insert(variantRecords);
          }
        }
      } catch (err) {
        console.error("Database product insertion failed:", err);
      }
    }

    const createdProduct = mapDbRowToProduct(productRecord, newProd.images || [], newProd.variants || []);
    if (!cachedAllProducts) {
      cachedAllProducts = [...fallbackProducts];
    }
    cachedAllProducts.unshift(createdProduct);

    return createdProduct;
  },

  /**
   * Update existing product
   */
  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    if (isDbConfigured()) {
      try {
        const dbUpdates: any = { updated_at: new Date().toISOString() };
        if (updates.name !== undefined) dbUpdates.name = updates.name;
        if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
        if (updates.subcategoryId !== undefined) dbUpdates.subcategory_id = updates.subcategoryId;
        if (updates.regularPrice !== undefined) dbUpdates.regular_price = Number(updates.regularPrice);
        if (updates.salePrice !== undefined) dbUpdates.sale_price = updates.salePrice ? Number(updates.salePrice) : null;
        if (updates.flashSalePrice !== undefined) dbUpdates.flash_sale_price = updates.flashSalePrice ? Number(updates.flashSalePrice) : null;
        if (updates.flashSaleEndsAt !== undefined) dbUpdates.flash_sale_ends_at = updates.flashSaleEndsAt;
        if (updates.clearancePrice !== undefined) dbUpdates.clearance_price = updates.clearancePrice ? Number(updates.clearancePrice) : null;
        if (updates.discountBadge !== undefined) dbUpdates.discount_badge = updates.discountBadge;
        if (updates.stockQuantity !== undefined) dbUpdates.stock_quantity = Number(updates.stockQuantity);
        if (updates.inStock !== undefined) dbUpdates.in_stock = updates.inStock;
        if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
        if (updates.hasVariants !== undefined) dbUpdates.has_variants = updates.hasVariants;
        if (updates.options !== undefined) dbUpdates.options = updates.options;
        if (updates.isFeatured !== undefined) dbUpdates.is_featured = updates.isFeatured;
        if (updates.isBestSeller !== undefined) dbUpdates.is_best_seller = updates.isBestSeller;
        if (updates.isFlashSale !== undefined) dbUpdates.is_flash_sale = updates.isFlashSale;
        if (updates.isCombo !== undefined) dbUpdates.is_combo = updates.isCombo;
        if (updates.isClearance !== undefined) dbUpdates.is_clearance = updates.isClearance;
        if (updates.features !== undefined) dbUpdates.features = updates.features;
        if (updates.specifications !== undefined) dbUpdates.specifications = updates.specifications;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        if (updates.careGuide !== undefined) dbUpdates.care_guide = updates.careGuide;
        if (updates.material !== undefined) dbUpdates.material = updates.material;
        if (updates.dimensions !== undefined) dbUpdates.dimensions = updates.dimensions;

        const { data, error } = await supabaseServer
          .from("products")
          .update(dbUpdates)
          .eq("id", id)
          .select("*, product_images(*), product_variants(*)")
          .single();

        if (!error && data) {
          // Sync images if updated
          let currentImages = data.product_images || [];
          if (updates.images && Array.isArray(updates.images)) {
            await supabaseServer.from("product_images").delete().eq("product_id", id);
            if (updates.images.length > 0) {
              const imageRecords = updates.images.map((img: any, idx: number) => ({
                id: img.id || `img-${id}-${idx}`,
                product_id: id,
                url: typeof img === "string" ? img : img.url,
                alt: (typeof img === "object" && img.alt) || data.name || "Product Image",
                is_primary: idx === 0,
                sort_order: idx,
              }));
              await supabaseServer.from("product_images").insert(imageRecords);
              currentImages = imageRecords;
            } else {
              currentImages = [];
            }
          }

          // Sync variants if updated
          let currentVariants = data.product_variants || [];
          if (updates.hasVariants !== undefined && updates.variants) {
            await supabaseServer.from("product_variants").delete().eq("product_id", id);
            if (updates.variants.length > 0) {
              const variantRecords = updates.variants.map((v, idx) => ({
                id: v.id || `var-${id}-${idx}`,
                product_id: id,
                sku: v.sku || `${data.sku}-${idx + 1}`,
                name: v.name,
                regular_price: v.regularPrice ? Number(v.regularPrice) : Number(data.regular_price),
                sale_price: v.salePrice ? Number(v.salePrice) : data.sale_price ? Number(data.sale_price) : null,
                stock_quantity: Number(v.stockQuantity) || 0,
                image_url: v.imageUrl || null,
                options: v.options || {},
                is_active: v.isActive !== false,
              }));
              await supabaseServer.from("product_variants").insert(variantRecords);
              currentVariants = variantRecords;
            } else {
              currentVariants = [];
            }
          }

          const updatedProd = mapDbRowToProduct(data, currentImages, currentVariants);
          if (cachedAllProducts) {
            const idx = cachedAllProducts.findIndex((p) => p.id === id);
            if (idx !== -1) cachedAllProducts[idx] = updatedProd;
          }
          return updatedProd;
        }
      } catch (err) {
        console.error("Database update failed in updateProduct:", err);
      }
    }

    if (cachedAllProducts) {
      const idx = cachedAllProducts.findIndex((p) => p.id === id);
      if (idx !== -1) {
        cachedAllProducts[idx] = { ...cachedAllProducts[idx], ...updates };
        return cachedAllProducts[idx];
      }
    }

    return null;
  },

  /**
   * Delete product
   */
  async deleteProduct(id: string): Promise<boolean> {
    if (isDbConfigured()) {
      try {
        await supabaseServer.from("products").delete().eq("id", id);
      } catch (err) {
        console.error("Database deletion failed in deleteProduct:", err);
      }
    }

    if (cachedAllProducts) {
      cachedAllProducts = cachedAllProducts.filter((p) => p.id !== id);
    }
    return true;
  },

  /**
   * Create new category
   */
  async createCategory(newCat: Partial<Category>): Promise<Category> {
    const id = newCat.id || `cat-${Date.now()}`;
    const slug =
      newCat.slug ||
      (newCat.name || "category")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    const categoryItem: Category = {
      id,
      slug,
      name: newCat.name || "New Category",
      description: newCat.description || "",
      imageUrl: newCat.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
      icon: newCat.icon || "category",
      itemCount: newCat.itemCount || 0,
      featured: !!newCat.featured,
      showInFooter: newCat.showInFooter !== undefined ? !!newCat.showInFooter : true,
      status: newCat.status || "active",
      subcategories: newCat.subcategories || [],
    };

    if (isDbConfigured()) {
      try {
        await supabaseServer.from("categories").insert({
          id: categoryItem.id,
          slug: categoryItem.slug,
          name: categoryItem.name,
          description: categoryItem.description,
          image_url: categoryItem.imageUrl,
          icon: categoryItem.icon,
          featured: categoryItem.featured,
          show_in_footer: categoryItem.showInFooter,
          status: categoryItem.status,
          subcategories: categoryItem.subcategories,
        });
      } catch (err) {
        console.error("Database insert failed in createCategory:", err);
      }
    }

    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    cachedCategories.push(categoryItem);
    lastDbCategoriesSync = Date.now();

    return categoryItem;
  },

  /**
   * Update category
   */
  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    if (isDbConfigured()) {
      try {
        const dbPatch: Record<string, unknown> = {};
        if (updates.name !== undefined) dbPatch.name = updates.name;
        if (updates.slug !== undefined) dbPatch.slug = updates.slug;
        if (updates.description !== undefined) dbPatch.description = updates.description;
        if (updates.imageUrl !== undefined) dbPatch.image_url = updates.imageUrl;
        if (updates.icon !== undefined) dbPatch.icon = updates.icon;
        if (updates.featured !== undefined) dbPatch.featured = updates.featured;
        if (updates.showInFooter !== undefined) dbPatch.show_in_footer = updates.showInFooter;
        if (updates.status !== undefined) dbPatch.status = updates.status;
        if (updates.subcategories !== undefined) dbPatch.subcategories = updates.subcategories;

        if (Object.keys(dbPatch).length > 0) {
          await supabaseServer.from("categories").update(dbPatch).eq("id", id);
        }
      } catch (err) {
        console.error("Database update failed in updateCategory:", err);
      }
    }

    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    const idx = cachedCategories.findIndex((c) => c.id === id || c.slug === id);
    if (idx !== -1) {
      cachedCategories[idx] = { ...cachedCategories[idx], ...updates };
      lastDbCategoriesSync = Date.now();
      return cachedCategories[idx];
    }
    return null;
  },

  /**
   * Delete category
   */
  async deleteCategory(id: string): Promise<boolean> {
    if (isDbConfigured()) {
      try {
        await supabaseServer.from("categories").delete().eq("id", id);
      } catch (err) {
        console.error("Database deletion failed in deleteCategory:", err);
      }
    }

    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    cachedCategories = cachedCategories.filter((c) => c.id !== id && c.slug !== id);
    lastDbCategoriesSync = Date.now();
    return true;
  },
};
