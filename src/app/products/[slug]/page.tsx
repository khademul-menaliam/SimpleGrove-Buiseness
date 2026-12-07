import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { Home, ArrowRight } from "lucide-react";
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
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }

  const primaryImage =
    product.images && product.images.length > 0 && product.images[0]?.url
      ? product.images[0].url
      : "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  const allImages = (product.images && product.images.length > 0 ? product.images : [{ url: primaryImage, alt: product.name }]).map((img) => ({
    url: img.url,
    alt: img.alt || product.name,
    width: 1200,
    height: 630,
  }));

  const cleanDescription = (product.shortDescription || product.description || product.name).slice(0, 160);
  const formattedTitle = `${product.name} (৳${product.price})`;

  return {
    title: formattedTitle,
    description: cleanDescription,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      type: "website",
      siteName: "SimpleGrove",
      title: formattedTitle,
      description: cleanDescription,
      url: `/products/${product.slug}`,
      images: allImages,
    },
    twitter: {
      card: "summary_large_image",
      title: formattedTitle,
      description: cleanDescription,
      images: [primaryImage],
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
      <div className="w-full bg-surface-subtle py-2 sm:py-3 border-b border-border-warm/60">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 flex items-center gap-1.5 sm:gap-2 font-body-sm text-[11px] sm:text-sm text-muted-olive">
          <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="opacity-50">/</span>
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="hover:text-primary transition-colors"
          >
            {product.categoryName || "Category"}
          </Link>
          <span className="opacity-50">/</span>
          <span className="text-on-surface font-semibold truncate">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Showcase Container */}
      <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 w-full mt-2 sm:mt-6">
        <ProductDetailClient product={product} />

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-10 border-t border-border-warm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="font-label-sm text-xs text-secondary font-bold uppercase tracking-wider">
                  RELATED COLLECTION
                </span>
                <h2 className="font-headline-lg text-2xl font-bold text-primary mt-1">
                  You May Also Like
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-primary font-semibold text-sm hover:text-secondary flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 md:gap-3">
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

