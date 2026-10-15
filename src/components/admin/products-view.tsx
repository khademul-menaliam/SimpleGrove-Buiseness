"use client";

import React, { useState } from "react";
import { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./admin-context";

interface ProductsViewProps {
  initialProducts: Product[];
}

export function ProductsView({ initialProducts }: ProductsViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [productSearch, setProductSearch] = useState("");
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  const [newProductForm, setNewProductForm] = useState({
    name: "",
    nameBn: "",
    sku: "",
    categorySlug: "baby-care",
    categoryNameBn: "বেবি কেয়ার ও ফিডিং",
    price: 990,
    compareAtPrice: 1250,
    stockQuantity: 20,
    bambooVariety: "Medical Grade Silicone",
    shortDescriptionBn: "",
    isFeatured: true,
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    const result = await uploadImage(file, "simplegrove/products");
    if (result.success && result.url) {
      setUploadedImageUrl(result.url);
    }
    setIsUploadingImage(false);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newProductForm,
        images: uploadedImageUrl
          ? [{ id: `img-${Date.now()}`, url: uploadedImageUrl, alt: newProductForm.name, isPrimary: true }]
          : [
              {
                id: `img-${Date.now()}`,
                url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
                alt: newProductForm.name,
                isPrimary: true,
              },
            ],
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success && data.product) {
        setProducts([data.product, ...products]);
        setIsAddProductOpen(false);
        setUploadedImageUrl("");
        showNotification("success", "New product added to catalog successfully!");
      } else {
        showNotification("error", data.message || "Failed to add product.");
      }
    } catch {
      showNotification("error", "Error connecting to server.");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setProducts(products.filter((p) => p.id !== id));
        showNotification("success", "Product removed from catalog.");
      }
    } catch {
      showNotification("error", "Failed to delete product.");
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch) return true;
    const query = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      (p.nameBn && p.nameBn.includes(query)) ||
      p.sku.toLowerCase().includes(query) ||
      p.categorySlug.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Products Catalog Manager</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Manage inventory, pricing, feature flags, and add new bilingual product items.
          </p>
        </div>

        <button
          onClick={() => setIsAddProductOpen(true)}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-card p-4 rounded-xl border border-border-warm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search products by title, Bangla name, SKU..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-warm relative overflow-hidden shrink-0 border border-border-warm">
                        {p.images?.[0]?.url && (
                          <img
                            src={p.images[0].url}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-primary">{p.name}</p>
                        <p className="text-[11px] text-muted-olive font-bangla">{p.nameBn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px]">{p.sku}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-surface-subtle border border-border-warm font-medium">
                      {p.categorySlug}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-primary">{formatPrice(p.price)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.inStock
                          ? "bg-success-leaf/10 text-success-leaf"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {p.inStock ? `${p.stockQuantity} in stock` : "Out of stock"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {p.isFeatured ? (
                      <span className="text-amber-500 font-bold">★ Featured</span>
                    ) : (
                      <span className="text-muted-olive">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      title="Delete Product"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-olive">
                    No products found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD NEW PRODUCT MODAL (BILINGUAL DUAL-FIELD) */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-card rounded-2xl border border-border-warm max-w-2xl w-full p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <h3 className="font-headline-sm text-lg font-bold text-primary">Add New Product to Store</h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="text-muted-olive hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Product Title (English)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Silicone Baby Feeding Bowl"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">পণ্যের নাম (বাংলা - Bengali)</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ফুড-গ্রেড সিলিকন বেবি ফিডিং বোল"
                    value={newProductForm.nameBn}
                    onChange={(e) => setNewProductForm({ ...newProductForm, nameBn: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Category</label>
                  <select
                    value={newProductForm.categorySlug}
                    onChange={(e) => {
                      const slug = e.target.value;
                      const bnNames: Record<string, string> = {
                        "baby-care": "বেবি কেয়ার ও ফিডিং",
                        "drinkware": "প্রিমিয়াম ওয়াটার বোতল",
                        "trending": "স্মার্ট লাইফস্টাইল গ্যাজেট",
                      };
                      setNewProductForm({
                        ...newProductForm,
                        categorySlug: slug,
                        categoryNameBn: bnNames[slug] || "লাইফস্টাইল",
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  >
                    <option value="baby-care">Baby Care & Feeding</option>
                    <option value="drinkware">Hydration & Drinkware</option>
                    <option value="trending">Smart Lifestyle Gadgets</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Selling Price (BDT)</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm({ ...newProductForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Regular Price (BDT)</label>
                  <input
                    type="number"
                    value={newProductForm.compareAtPrice}
                    onChange={(e) => setNewProductForm({ ...newProductForm, compareAtPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.stockQuantity}
                    onChange={(e) => setNewProductForm({ ...newProductForm, stockQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-primary mb-1">Material / Variety</label>
                  <input
                    type="text"
                    placeholder="e.g. Food Grade Silicone / BPA-Free"
                    value={newProductForm.bambooVariety}
                    onChange={(e) => setNewProductForm({ ...newProductForm, bambooVariety: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block font-bold text-primary mb-1">Product Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter image URL or upload below..."
                    value={uploadedImageUrl}
                    onChange={(e) => setUploadedImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                  />
                  <label className="px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep flex items-center gap-1">
                    {isUploadingImage ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="material-symbols-outlined text-[16px]">upload</span>
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-border-warm flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-warm text-muted-olive hover:text-primary font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold shadow hover:bg-forest-deep transition-all cursor-pointer"
                >
                  Create & Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
