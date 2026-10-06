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
  price: number;
  compareAtPrice?: number;
  discountBadge?: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockQuantity: number;
  bambooVariety: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
  isFlashSale?: boolean;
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

