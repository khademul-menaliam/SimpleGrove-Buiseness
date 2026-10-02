import { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { productService } from "@/services/product-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await productService.getAllProducts();
  const categories = await productService.getAllCategories();
  const baseUrl = siteConfig.url;

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(product.updatedAt || product.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const categoryRoutes = categories.map((category) => ({
    url: `${baseUrl}/shop?category=${category.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const staticRoutes = [
    "",
    "/shop",
    "/checkout",
    "/cart",
    "/contact",
    "/return-and-refund",
    "/delivery-and-payment",
    "/privacy-policy",
    "/terms-and-conditions",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
