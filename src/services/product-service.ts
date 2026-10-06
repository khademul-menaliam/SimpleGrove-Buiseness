import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { products as fallbackProducts } from "@/data/products";
import { affiliateProducts } from "@/data/affiliate-products";
import { categories as fallbackCategories } from "@/data/categories";
import { supabaseServer } from "@/lib/supabase/server";

// Helper to check if DB is configured
const isDbConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co"));

// In-memory cache for instant zero-latency responses
let cachedAllProducts: Product[] = [...fallbackProducts];
let cachedCategories: Category[] = [...fallbackCategories];

// Format database row to Product interface
function mapDbRowToProduct(row: any, images: any[] = []): Product {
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

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    categorySlug: row.category_slug,
    categoryName: row.category_name || row.category_name_bn || "Category",
    subCategorySlug: row.subcategory_slug || row.sub_category_slug || undefined,
    subCategoryName: row.subcategory_name || row.sub_category_name || row.subcategory_name_bn || undefined,
    shortDescription: row.short_description || row.short_description_bn || "",
    description: row.description || row.description_bn || "",
    careGuide: row.care_guide || row.care_guide_bn || "",
    price: Number(row.price),
    compareAtPrice: row.compare_at_price ? Number(row.compare_at_price) : undefined,
    discountBadge: row.discount_badge || undefined,
    rating: row.rating ? Number(row.rating) : 5.0,
    reviewCount: row.review_count ? Number(row.review_count) : 0,
    inStock: row.in_stock !== false,
    stockQuantity: row.stock_quantity ? Number(row.stock_quantity) : 0,
    bambooVariety: row.bamboo_variety || "Food Grade",
    isFeatured: !!row.is_featured,
    isBestSeller: !!row.is_best_seller,
    dimensions: row.dimensions || undefined,
    material: row.material || undefined,
    holderType: row.holder_type || undefined,
    images: productImages,
    features: row.features || row.features_bn || [
      "100% Premium & Safe Material",
      "High Quality Finishing & Long-lasting Durability",
      "BPA-Free & Certified Food-Safe",
    ],
    specifications: row.specifications || [],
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
    bambooVariety?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sort?: string;
    search?: string;
  }): Promise<Product[]> {
    let list = [...(cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts)];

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
    const list = cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts;
    return list.filter((p) => p.isFeatured);
  },

  /**
   * Get Single Product by Slug instantly
   */
  async getProductBySlug(slug: string): Promise<Product | null> {
    const list = cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts;
    const found = list.find((p) => p.slug === slug);
    if (found) return found;
    return affiliateProducts.find((p) => p.slug === slug) || null;
  },

  /**
   * Get Single Product by ID instantly
   */
  async getProductById(id: string): Promise<Product | null> {
    const list = cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts;
    const found = list.find((p) => p.id === id);
    if (found) return found;
    return affiliateProducts.find((p) => p.id === id) || null;
  },

  /**
   * Get Related Products in same category instantly
   */
  async getRelatedProducts(categorySlug: string, currentProductId: string): Promise<Product[]> {
    const list = cachedAllProducts.length > 0 ? cachedAllProducts : fallbackProducts;
    return list
      .filter((p) => p.categorySlug === categorySlug && p.id !== currentProductId)
      .slice(0, 5);
  },

  /**
   * Get all categories instantly
   */
  async getAllCategories(): Promise<Category[]> {
    return cachedCategories.length > 0 ? cachedCategories : fallbackCategories;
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

    const productRecord = {
      id,
      slug,
      sku: newProd.sku || `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newProd.name || "SimpleGrove Artisanal Craft",
      name_bn: newProd.nameBn || newProd.name || "SimpleGrove Product",
      category_slug: newProd.categorySlug || "baby-care",
      category_name_bn: newProd.categoryNameBn || newProd.categoryName || "Baby Care & Feeding",
      short_description_bn: newProd.shortDescriptionBn || "",
      description_bn: newProd.descriptionBn || "",
      price: Number(newProd.price) || 990,
      compare_at_price: Number(newProd.compareAtPrice) || null,
      in_stock: newProd.inStock !== false,
      stock_quantity: Number(newProd.stockQuantity) || 15,
      bamboo_variety: newProd.bambooVariety || "Food Grade Silicone",
      is_featured: !!newProd.isFeatured,
      is_best_seller: !!newProd.isBestSeller,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isDbConfigured()) {
      try {
        const { error } = await supabaseServer.from("products").insert(productRecord);
        if (!error && newProd.images && newProd.images.length > 0) {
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
      } catch (err) {
        console.error("Database product insertion failed:", err);
      }
    }

    return mapDbRowToProduct(productRecord, newProd.images || []);
  },

  /**
   * Update existing product
   */
  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    if (isDbConfigured()) {
      try {
        const dbUpdates: any = { updated_at: new Date().toISOString() };
        if (updates.name) dbUpdates.name = updates.name;
        if (updates.nameBn) dbUpdates.name_bn = updates.nameBn;
        if (updates.price !== undefined) dbUpdates.price = updates.price;
        if (updates.compareAtPrice !== undefined) dbUpdates.compare_at_price = updates.compareAtPrice;
        if (updates.stockQuantity !== undefined) dbUpdates.stock_quantity = updates.stockQuantity;
        if (updates.inStock !== undefined) dbUpdates.in_stock = updates.inStock;
        if (updates.isFeatured !== undefined) dbUpdates.is_featured = updates.isFeatured;

        const { data, error } = await supabaseServer
          .from("products")
          .update(dbUpdates)
          .eq("id", id)
          .select("*, product_images(*)")
          .single();

        if (!error && data) {
          return mapDbRowToProduct(data, data.product_images);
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
      nameBn: newCat.nameBn || newCat.name || "New Category",
      description: newCat.description || "",
      descriptionBn: newCat.descriptionBn || newCat.description || "",
      imageUrl: newCat.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
      icon: newCat.icon || "category",
      itemCount: newCat.itemCount || 0,
      featured: !!newCat.featured,
      showInFooter: newCat.showInFooter !== undefined ? !!newCat.showInFooter : true,
      status: newCat.status || "active",
      subcategories: newCat.subcategories || [],
    };

    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    cachedCategories.push(categoryItem);

    return categoryItem;
  },

  /**
   * Update category
   */
  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    const idx = cachedCategories.findIndex((c) => c.id === id || c.slug === id);
    if (idx !== -1) {
      cachedCategories[idx] = { ...cachedCategories[idx], ...updates };
      return cachedCategories[idx];
    }
    return null;
  },

  /**
   * Delete category
   */
  async deleteCategory(id: string): Promise<boolean> {
    if (!cachedCategories) {
      cachedCategories = [...fallbackCategories];
    }
    cachedCategories = cachedCategories.filter((c) => c.id !== id && c.slug !== id);
    return true;
  },
};
