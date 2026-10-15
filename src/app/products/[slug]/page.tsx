import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { productService } from "@/services/product-service";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { ProductCard } from "@/components/product/product-card";
import { ProductJsonLd } from "@/components/seo/structured-data";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | SimpleGrove",
    };
  }

  return {
    title: `${product.name} | ৳${product.price} - SimpleGrove`,
    description: product.description || product.shortDescriptionBn || product.name,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: product.name,
      description: product.description || product.shortDescriptionBn || product.name,
      images: product.images.map((img) => ({
        url: img.url,
        alt: img.alt,
      })),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await productService.getRelatedProducts(
    product.categorySlug,
    product.id
  );

  return (
    <div className="flex flex-col w-full pb-16">
      <ProductJsonLd product={product} />

      {/* Breadcrumb Bar */}
      <div className="w-full bg-surface-subtle py-3 border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 font-body-sm text-xs sm:text-sm text-muted-olive">
          <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">home</span>
            <span>Home</span>
          </Link>
          <span className="opacity-50">/</span>
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="hover:text-primary transition-colors"
          >
            {product.categoryName || product.categoryNameBn || "Category"}
          </Link>
          <span className="opacity-50">/</span>
          <span className="text-on-surface font-semibold truncate">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Showcase Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full mt-6 sm:mt-8">
        <ProductDetailClient product={product} />

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-10 border-t border-border-warm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="font-label-sm text-xs text-bamboo-tan font-bold uppercase tracking-wider">
                  RELATED COLLECTION
                </span>
                <h2 className="font-headline-lg text-2xl font-bold text-primary mt-1">
                  You May Also Like
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-primary font-semibold text-sm hover:text-success-leaf flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <span className="material-symbols-outlined text-[18px]">east</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-4">
              {relatedProducts.slice(0, 5).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

