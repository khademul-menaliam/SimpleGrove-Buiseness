export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  width?: number;
  height?: number;
  isPrimary?: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductOption {
  name: string;      // e.g. "Color", "Size"
  values: string[];  // e.g. ["Pastel Pink", "Mint Green", "Ocean Blue"]
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;      // e.g. "Pastel Pink / 500ml" or "Red / XL"
  regularPrice?: number; // Variant MRP. If undefined, inherits parent product's regularPrice
  salePrice?: number;    // Variant Sale Price. If undefined, inherits parent product's salePrice
  stockQuantity: number;
  imageUrl?: string;
  options?: Record<string, string>; // e.g. { "Color": "Red", "Size": "XL" }
  isActive?: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  categoryId?: string;
  categorySlug: string;
  categoryName?: string;
  subcategoryId?: string;
  subCategorySlug?: string;
  subCategoryName?: string;
  shortDescription?: string;
  description?: string;
  careGuide?: string;

  // --- CLEAN & SIMPLIFIED PRICING ---
  regularPrice?: number;       // Base MRP (e.g. ৳ 1,250)
  salePrice?: number;          // Everyday Store Offer Price (e.g. ৳ 990). If omitted, regularPrice is used.
  price: number;               // Active computed selling price
  compareAtPrice?: number;     // Strike-through original price (points to regularPrice when sale is active)
  flashSalePrice?: number;     // Limited-Time Flash Sale Price
  flashSaleEndsAt?: string;    // ISO timestamp for automated countdown expiry
  clearancePrice?: number;     // Final Stock Clearance Price
  discountBadge?: string;      // Custom override badge (e.g. "HOT DEAL")

  // --- INVENTORY & VISIBILITY ---
  stockQuantity: number;
  inStock: boolean;
  isActive?: boolean;
  rating: number;
  reviewCount: number;

  // --- VARIANTS SUPPORT (Sizes, Colors, Capacities) ---
  hasVariants?: boolean;
  options?: ProductOption[];
  variants?: ProductVariant[];

  // --- PROMOTION FLAGS ---
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
  isFlashSale?: boolean;
  isClearance?: boolean;

  // --- AFFILIATE SUPPORT ---
  isAffiliate?: boolean;
  affiliateUrl?: string;
  affiliatePartner?: string;
  affiliateButtonText?: string;

  // --- DETAILS ---
  dimensions?: string;
  material?: string;
  holderType?: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
  features?: string[];
  reviews?: ProductReview[];
  createdAt: string;
  updatedAt: string;
}
