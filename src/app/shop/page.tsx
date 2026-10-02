import React, { Suspense } from "react";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { productService } from "@/services/product-service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

export const metadata: Metadata = {
  title: "শপ ক্যাটালগ | সকল বাঁশ ও বেতের হস্তশিল্প কালেকশন",
  description:
    "যশোরের ঐতিহ্যবাহী কারিগরদের তৈরি ১০০% খাঁটি বাঁশের ল্যাম্পশেড, ফলঝুড়ি, ফুলদানি ও কম্বো সেটের সম্পূর্ণ ক্যাটালগ দেখুন ও সারা দেশে ক্যাশ অন ডেলিভারিতে অর্ডার করুন।",
  alternates: {
    canonical: "/shop",
  },
};

export default async function ShopPage() {
  const products = await productService.getAllProducts();
  const categories = await productService.getAllCategories();

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-olive font-medium">ক্যাটালগ লোড হচ্ছে...</p>
        </div>
      }
    >
      <ShopCatalogClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
