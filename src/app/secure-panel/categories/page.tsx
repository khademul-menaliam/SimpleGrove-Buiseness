import { productService } from "@/services/product-service";
import { CategoriesView } from "@/components/admin/categories-view";

export const metadata = {
  title: "Category Architecture | SimpleGrove Admin",
  description: "Manage Parent categories and child subcategories dynamically.",
};

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await productService.getAllCategories();
  return <CategoriesView initialCategories={categories} />;
}
