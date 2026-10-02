import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { products } from "@/data/products";
import { categories } from "@/data/categories";

/**
 * Product Service Layer
 * Seamlessly manages data fetching from Supabase with graceful fallback to mock data
 */
// Dynamic product store that retains runtime admin edits and additions
let dynamicProducts: Product[] = [...products];
const dynamicCategories: Category[] = [...categories];

/**
 * Product Service Layer
 * Seamlessly manages data fetching and CRUD mutations for Admin & Storefront
 */
export const productService = {
  async getAllProducts(filters?: {
    category?: string;
    bambooVariety?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sort?: string;
    search?: string;
  }): Promise<Product[]> {
    let result = [...dynamicProducts];

    if (!filters) return result;

    if (filters.category && filters.category !== "all") {
      result = result.filter(
        (p) => p.categorySlug.toLowerCase() === filters.category?.toLowerCase()
      );
    }

    if (filters.bambooVariety) {
      result = result.filter((p) =>
        p.bambooVariety.toLowerCase().includes(filters.bambooVariety!.toLowerCase())
      );
    }

    if (filters.minPrice !== undefined) {
      result = result.filter((p) => p.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      result = result.filter((p) => p.price <= filters.maxPrice!);
    }

    if (filters.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.nameBn.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryNameBn.toLowerCase().includes(q)
      );
    }

    if (filters.sort) {
      if (filters.sort === "price-asc") {
        result.sort((a, b) => a.price - b.price);
      } else if (filters.sort === "price-desc") {
        result.sort((a, b) => b.price - a.price);
      } else if (filters.sort === "popular") {
        result.sort((a, b) => b.reviewCount - a.reviewCount);
      } else if (filters.sort === "newest") {
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    }

    return result;
  },

  async getFeaturedProducts(): Promise<Product[]> {
    return dynamicProducts.filter((p) => p.isFeatured);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const product = dynamicProducts.find((p) => p.slug === slug);
    return product || null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const product = dynamicProducts.find((p) => p.id === id);
    return product || null;
  },

  async getRelatedProducts(categorySlug: string, currentProductId: string): Promise<Product[]> {
    return dynamicProducts
      .filter((p) => p.categorySlug === categorySlug && p.id !== currentProductId)
      .slice(0, 4);
  },

  async getAllCategories(): Promise<Category[]> {
    return dynamicCategories;
  },

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    return dynamicCategories.find((c) => c.slug === slug) || null;
  },

  async createProduct(newProd: Partial<Product>): Promise<Product> {
    const id = newProd.id || `sg-prod-${Date.now()}`;
    const slug =
      newProd.slug ||
      (newProd.name || "item")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") + `-${Date.now().toString().slice(-4)}`;

    const fullProduct: Product = {
      id,
      slug,
      name: newProd.name || "SimpleGrove Artisanal Craft",
      nameBn: newProd.nameBn || newProd.name || "সিম্পলগ্রোভ কারুশিল্প",
      shortDescriptionBn: newProd.shortDescriptionBn || "",
      descriptionBn: newProd.descriptionBn || "",
      price: Number(newProd.price) || 990,
      compareAtPrice: Number(newProd.compareAtPrice) || 1200,
      inStock: newProd.inStock !== false,
      stockQuantity: Number(newProd.stockQuantity) || 15,
      sku: newProd.sku || `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      categorySlug: newProd.categorySlug || "pendant-lamps",
      categoryNameBn: newProd.categoryNameBn || "ঝুলন্ত ল্যাম্পশেড",
      images: newProd.images && newProd.images.length > 0 ? newProd.images : [
        {
          id: `img-${Date.now()}`,
          url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
          alt: newProd.name || "SimpleGrove Craft",
          isPrimary: true,
        }
      ],
      bambooVariety: newProd.bambooVariety || "পাহাড়ি তল্লা বাঁশ",
      dimensions: newProd.dimensions || "১২ ইঞ্চি × ১৪ ইঞ্চি",
      material: newProd.material || "১০০% প্রাকৃতিক বাঁশ ও বেত",
      holderType: newProd.holderType || "E27",
      featuresBn: newProd.featuresBn || [
        "১০০% প্রাকৃতিক পাহাড়ি তল্লা বাঁশ",
        "বরিক-বোরাক্স অ্যান্টি-ফাঙ্গাল ট্রিটমেন্ট",
        "হাতে তৈরি দীর্ঘস্থায়ী কারুকাজ",
      ],
      specifications: newProd.specifications || [
        { label: "হোল্ডার টাইপ", value: "E27 স্ট্যান্ডার্ড" },
        { label: "প্রস্তাবিত বাল্ব", value: "4W-8W LED Warm White" },
        { label: "ফিনিশিং", value: "ম্যাট ন্যাচারাল সেল্যাক" },
      ],
      isFeatured: !!newProd.isFeatured,
      isBestSeller: !!newProd.isBestSeller,
      rating: 5.0,
      reviewCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dynamicProducts.unshift(fullProduct);
    return fullProduct;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const idx = dynamicProducts.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    dynamicProducts[idx] = {
      ...dynamicProducts[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return dynamicProducts[idx];
  },

  async deleteProduct(id: string): Promise<boolean> {
    const prevLen = dynamicProducts.length;
    dynamicProducts = dynamicProducts.filter((p) => p.id !== id);
    return dynamicProducts.length < prevLen;
  },
};

