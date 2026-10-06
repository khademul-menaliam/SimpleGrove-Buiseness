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
  nameBn?: string;
  categorySlug: string;
  categoryName?: string;
  categoryNameBn?: string;
  subCategorySlug?: string;
  subCategoryName?: string;
  subCategoryNameBn?: string;
  shortDescription?: string;
  shortDescriptionBn?: string;
  description?: string;
  descriptionBn?: string;
  careGuide?: string;
  careGuideBn?: string;

  // --- MULTI-TIER PRICING ARCHITECTURE ---
  price: number;              // Active default selling price (fallback)
  regularPrice?: number;      // Regular MRP / Box MSRP Price (e.g. ৳ 2,000)
  salePrice?: number;         // Everyday Store Offer Price (e.g. ৳ 1,650)
  flashSalePrice?: number;    // Limited-Time Flash Sale Price (e.g. ৳ 1,350)
  clearancePrice?: number;    // Final Stock Clearance Price (e.g. ৳ 999)
  compareAtPrice?: number;    // Strike-through original price
  discountBadge?: string;     // Custom override badge (e.g. "HOT DEAL")
  flashSaleEndsAt?: string;   // ISO timestamp for automated expiry

  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockQuantity: number;
  bambooVariety: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
  isFlashSale?: boolean;
  isClearance?: boolean;
  isAffiliate?: boolean;
  affiliateUrl?: string;
  affiliatePartner?: string;
  affiliateButtonText?: string;
  dimensions?: string;
  material?: string;
  holderType?: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
  features?: string[];
  featuresBn?: string[];
  reviews?: ProductReview[];
  createdAt: string;
  updatedAt: string;
}
