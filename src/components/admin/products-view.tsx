"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Product, ProductOption, ProductVariant } from "@/types/product";
import { Category } from "@/types/category";
import { categories as defaultCategories } from "@/data/categories";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./admin-context";

interface ProductsViewProps {
  initialProducts: Product[];
}

export function ProductsView({ initialProducts }: ProductsViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categoriesList, setCategoriesList] = useState<Category[]>(defaultCategories);
  const [productSearch, setProductSearch] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "out_of_stock">("all");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeFormTab, setActiveFormTab] = useState<"basics" | "variants" | "media_stock" | "details_deals">("basics");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [newOptionName, setNewOptionName] = useState("");
  const [newOptionValueInputs, setNewOptionValueInputs] = useState<Record<number, string>>({});
  const [bulkPriceInput, setBulkPriceInput] = useState<string>("");
  const [bulkStockInput, setBulkStockInput] = useState<string>("");

  // Form State for Add / Edit
  const defaultFormState = {
    id: "",
    name: "",
    sku: "",
    categorySlug: "baby-care",
    subCategorySlug: "",
    regularPrice: 1250,
    salePrice: 990,
    flashSalePrice: 0,
    flashSaleEndsAt: "",
    clearancePrice: 0,
    discountBadge: "",
    stockQuantity: 25,
    inStock: true,
    isActive: true,
    isFeatured: false,
    isBestSeller: false,
    isFlashSale: false,
    isCombo: false,
    isClearance: false,
    hasVariants: false,
    options: [] as ProductOption[],
    variants: [] as ProductVariant[],
    material: "100% Food-Grade Safe Silicone",
    dimensions: "",
    shortDescription: "",
    description: "",
    careGuide: "",
    imageUrl: "",
    features: ["100% Food-Grade Safe Material", "Cash on Delivery Available Nationwide"],
    newFeatureInput: "",
  };

  const [formData, setFormData] = useState(defaultFormState);

  // Load dynamic categories from API
  useEffect(() => {
    fetch("/api/admin/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.categories) {
          setCategoriesList(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Quick category & subcategory helper
  const selectedCategoryObj = categoriesList.find((c) => c.slug === formData.categorySlug);
  const availableSubcategories = selectedCategoryObj?.subcategories || [];

  const handleCategoryChange = (slug: string) => {
    const cat = categoriesList.find((c) => c.slug === slug);
    const firstSub = cat?.subcategories?.[0]?.slug || "";
    setFormData((prev) => ({
      ...prev,
      categorySlug: slug,
      subCategorySlug: firstSub,
    }));
  };

  // Open Add Product Modal
  const openAddModal = () => {
    setFormData({
      ...defaultFormState,
      sku: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      categorySlug: categoriesList[0]?.slug || "baby-care",
      options: [
        { name: "Color", values: ["Pastel Pink", "Mint Green"] },
        { name: "Size", values: ["Standard (500ml)", "Large (750ml)"] }
      ],
      variants: [],
    });
    setEditingProduct(null);
    setActiveFormTab("basics");
    setIsAddModalOpen(true);
  };

  // Open Edit Product Modal
  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      id: product.id,
      name: product.name || "",
      sku: product.sku || "",
      categorySlug: product.categorySlug || "baby-care",
      subCategorySlug: product.subCategorySlug || "",
      regularPrice: product.regularPrice || product.price || 0,
      salePrice: product.salePrice || (product.compareAtPrice ? product.price : 0),
      flashSalePrice: product.flashSalePrice || 0,
      flashSaleEndsAt: product.flashSaleEndsAt || "",
      clearancePrice: product.clearancePrice || 0,
      discountBadge: product.discountBadge || "",
      stockQuantity: product.stockQuantity || 0,
      inStock: product.inStock !== false,
      isActive: product.isActive !== false,
      isFeatured: !!product.isFeatured,
      isBestSeller: !!product.isBestSeller,
      isFlashSale: !!product.isFlashSale,
      isCombo: !!product.isCombo,
      isClearance: !!product.isClearance,
      hasVariants: !!product.hasVariants,
      options: product.options && product.options.length > 0 ? product.options : [],
      variants: product.variants && product.variants.length > 0 ? product.variants : [],
      material: product.material || "",
      dimensions: product.dimensions || "",
      shortDescription: product.shortDescription || "",
      description: product.description || "",
      careGuide: product.careGuide || "",
      imageUrl: product.images?.[0]?.url || "",
      features: product.features && product.features.length > 0 ? product.features : ["100% Safe Material"],
      newFeatureInput: "",
    });
    setActiveFormTab("basics");
    setIsAddModalOpen(true);
  };

  // --- VARIANT COMBINATION BUILDER HELPERS ---
  const handleAddOptionGroup = () => {
    if (!newOptionName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      options: [...(prev.options || []), { name: newOptionName.trim(), values: [] }],
    }));
    setNewOptionName("");
  };

  const handleRemoveOptionGroup = (optIdx: number) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.filter((_, idx) => idx !== optIdx),
    }));
  };

  const handleAddOptionValue = (optIdx: number) => {
    const val = (newOptionValueInputs[optIdx] || "").trim();
    if (!val) return;
    setFormData((prev) => {
      const nextOptions = [...prev.options];
      if (!nextOptions[optIdx].values.includes(val)) {
        nextOptions[optIdx].values.push(val);
      }
      return { ...prev, options: nextOptions };
    });
    setNewOptionValueInputs((prev) => ({ ...prev, [optIdx]: "" }));
  };

  const handleRemoveOptionValue = (optIdx: number, valIdx: number) => {
    setFormData((prev) => {
      const nextOptions = [...prev.options];
      nextOptions[optIdx].values.splice(valIdx, 1);
      return { ...prev, options: nextOptions };
    });
  };

  // Automatically generates all cross combinations (e.g. Color x Size)
  const handleGenerateVariantCombinations = () => {
    const validOptions = (formData.options || []).filter((o) => o.values && o.values.length > 0);
    if (validOptions.length === 0) {
      showNotification("error", "Please add at least one option and values (e.g. Color or Size).");
      return;
    }

    // Cartesian product helper
    const cartesian = (arrays: string[][]): string[][] => {
      return arrays.reduce<string[][]>(
        (acc, curr) => acc.flatMap((x) => curr.map((y) => [...x, y])),
        [[]]
      );
    };

    const valueArrays = validOptions.map((o) => o.values);
    const combinations = cartesian(valueArrays);

    const baseRegular = formData.regularPrice || 0;
    const baseSale = formData.salePrice || undefined;

    const generatedVariants: ProductVariant[] = combinations.map((combo, idx) => {
      const name = combo.join(" / ");
      const optionsMap: Record<string, string> = {};
      validOptions.forEach((opt, optIdx) => {
        optionsMap[opt.name] = combo[optIdx];
      });

      const cleanSkuSuffix = combo
        .map((c) => c.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4))
        .join("-");

      return {
        id: `var-${Date.now()}-${idx}`,
        productId: formData.id || "",
        sku: `${formData.sku || "SG"}-${cleanSkuSuffix || idx + 1}`,
        name,
        regularPrice: baseRegular,
        salePrice: baseSale,
        stockQuantity: Math.max(5, Math.floor((formData.stockQuantity || 20) / combinations.length)),
        options: optionsMap,
        isActive: true,
      };
    });

    setFormData((prev) => ({
      ...prev,
      hasVariants: true,
      variants: generatedVariants,
    }));
    showNotification("success", `Generated ${generatedVariants.length} variant combinations with base pricing!`);
  };

  // 1-Click Copy Base Prices to All Variants
  const handleApplyBasePricesToAll = () => {
    const baseReg = formData.regularPrice || 0;
    const baseSale = formData.salePrice || undefined;
    setFormData((prev) => ({
      ...prev,
      variants: (prev.variants || []).map((v) => ({
        ...v,
        regularPrice: baseReg,
        salePrice: baseSale,
      })),
    }));
    showNotification("success", `Applied ৳${baseReg} regular price to all variants!`);
  };

  // Bulk Apply Custom Price to All
  const handleApplyBulkPrice = () => {
    const num = Number(bulkPriceInput);
    if (isNaN(num) || num <= 0) return;
    setFormData((prev) => ({
      ...prev,
      variants: (prev.variants || []).map((v) => ({
        ...v,
        regularPrice: num,
      })),
    }));
    setBulkPriceInput("");
    showNotification("success", `Updated all variants regular price to ৳${num}`);
  };

  // Bulk Apply Stock to All
  const handleApplyBulkStock = () => {
    const num = Number(bulkStockInput);
    if (isNaN(num) || num < 0) return;
    setFormData((prev) => ({
      ...prev,
      variants: (prev.variants || []).map((v) => ({
        ...v,
        stockQuantity: num,
      })),
    }));
    setBulkStockInput("");
    showNotification("success", `Updated all variants stock to ${num} units`);
  };

  const handleUpdateVariantRow = (idx: number, field: keyof ProductVariant, value: any) => {
    setFormData((prev) => {
      const nextVariants = [...(prev.variants || [])];
      nextVariants[idx] = { ...nextVariants[idx], [field]: value };
      return { ...prev, variants: nextVariants };
    });
  };

  const handleRemoveVariantRow = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: (prev.variants || []).filter((_, i) => i !== idx),
    }));
  };

  // Image File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    const result = await uploadImage(file, "simplegrove/products");
    if (result.success && result.url) {
      setFormData((prev) => ({ ...prev, imageUrl: result.url || "" }));
      showNotification("success", "Product image uploaded successfully!");
    } else {
      showNotification("error", "Image upload failed. Please try again.");
    }
    setIsUploadingImage(false);
  };

  // Add Feature Chip
  const handleAddFeature = () => {
    if (!formData.newFeatureInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, prev.newFeatureInput.trim()],
      newFeatureInput: "",
    }));
  };

  const handleRemoveFeature = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  };

  // Fast One-Click Toggle for Active/Inactive
  const handleToggleActive = async (id: string, currentActive: boolean) => {
    const newActiveState = !currentActive;
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: newActiveState } : p))
    );

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: newActiveState }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification(
          "success",
          `Product is now ${newActiveState ? "ACTIVE (Live on store)" : "INACTIVE (Hidden)"}`
        );
      } else {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isActive: currentActive } : p))
        );
        showNotification("error", "Failed to update product visibility.");
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: currentActive } : p))
      );
      showNotification("error", "Server connection error.");
    }
  };

  // Fast One-Click Toggle for Stock Status
  const handleToggleStock = async (id: string, currentInStock: boolean) => {
    const newInStock = !currentInStock;
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: newInStock } : p))
    );

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, inStock: newInStock }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", `Stock status updated: ${newInStock ? "In Stock" : "Out of Stock"}`);
      } else {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, inStock: currentInStock } : p))
        );
      }
    } catch {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, inStock: currentInStock } : p))
      );
    }
  };

  // Save Product (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification("error", "Please enter a product title.");
      return;
    }
    if (!formData.regularPrice || formData.regularPrice <= 0) {
      showNotification("error", "Please enter a valid regular price.");
      return;
    }

    try {
      const catObj = categoriesList.find((c) => c.slug === formData.categorySlug);
      const subObj = catObj?.subcategories?.find((s) => s.slug === formData.subCategorySlug);

      const imagesPayload = formData.imageUrl
        ? [{ id: `img-${Date.now()}`, url: formData.imageUrl, alt: formData.name, isPrimary: true }]
        : [
            {
              id: `img-${Date.now()}`,
              url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
              alt: formData.name,
              isPrimary: true,
            },
          ];

      const regularPrice = Number(formData.regularPrice);
      const salePrice = formData.salePrice && Number(formData.salePrice) > 0 ? Number(formData.salePrice) : undefined;

      const payload = {
        ...formData,
        categoryId: catObj?.id || undefined,
        subcategoryId: subObj?.id || undefined,
        categorySlug: catObj?.slug || formData.categorySlug,
        categoryName: catObj?.name || formData.categorySlug,
        subCategorySlug: subObj?.slug || formData.subCategorySlug || undefined,
        subCategoryName: subObj?.name || undefined,
        regularPrice,
        salePrice,
        price: salePrice && salePrice < regularPrice ? salePrice : regularPrice,
        compareAtPrice: salePrice && salePrice < regularPrice ? regularPrice : undefined,
        flashSalePrice: formData.isFlashSale && formData.flashSalePrice ? Number(formData.flashSalePrice) : undefined,
        clearancePrice: formData.isClearance && formData.clearancePrice ? Number(formData.clearancePrice) : undefined,
        images: imagesPayload,
      };

      if (editingProduct) {
        // UPDATE existing
        const res = await fetch("/api/admin/products", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
          setIsAddModalOpen(false);
          showNotification("success", "Product updated successfully!");
        } else {
          showNotification("error", data.message || "Failed to update product.");
        }
      } else {
        // CREATE new
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.product) {
          setProducts([data.product, ...products]);
          setIsAddModalOpen(false);
          showNotification("success", "New product created and published!");
        } else {
          showNotification("error", data.message || "Failed to add product.");
        }
      }
    } catch {
      showNotification("error", "Error connecting to server.");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setProducts(products.filter((p) => p.id !== id));
        showNotification("success", "Product permanently removed.");
      } else {
        showNotification("error", "Failed to delete product.");
      }
    } catch {
      showNotification("error", "Server error while deleting product.");
    }
  };

  // Filtered Products for Table
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search
      if (productSearch) {
        const query = productSearch.toLowerCase();
        const matchesQuery =
          p.name.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query) ||
          p.categorySlug.toLowerCase().includes(query) ||
          (p.subCategoryName && p.subCategoryName.toLowerCase().includes(query));
        if (!matchesQuery) return false;
      }

      // Category filter
      if (selectedCategoryFilter !== "all" && p.categorySlug !== selectedCategoryFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === "active" && p.isActive === false) return false;
      if (statusFilter === "inactive" && p.isActive !== false) return false;
      if (statusFilter === "out_of_stock" && p.inStock !== false) return false;

      return true;
    });
  }, [products, productSearch, selectedCategoryFilter, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive !== false).length;
    const inactive = products.filter((p) => p.isActive === false).length;
    const outOfStock = products.filter((p) => p.inStock === false).length;
    return { total, active, inactive, outOfStock };
  }, [products]);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div>
          <h2 className="font-headline-sm text-xl font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-bamboo-tan text-[24px]">inventory_2</span>
            <span>Product Catalog Manager</span>
          </h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Add products with simple regular & offer prices, control stock, and toggle store visibility with 1-click.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto active:scale-95"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Add New Product</span>
        </button>
      </div>

      {/* 2. Quick Status Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "all"
              ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary/20"
              : "bg-surface-card border-border-warm hover:bg-surface-subtle"
          }`}
        >
          <p className="text-[11px] font-semibold text-muted-olive uppercase">Total Catalog</p>
          <p className="text-2xl font-bold text-primary mt-1">{stats.total}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("active")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "active"
              ? "bg-success-leaf/10 border-success-leaf shadow-xs ring-1 ring-success-leaf/30"
              : "bg-surface-card border-border-warm hover:bg-surface-subtle"
          }`}
        >
          <p className="text-[11px] font-semibold text-success-leaf uppercase flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success-leaf animate-pulse" />
            <span>Active on Store</span>
          </p>
          <p className="text-2xl font-bold text-success-leaf mt-1">{stats.active}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("inactive")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "inactive"
              ? "bg-amber-500/10 border-amber-500 shadow-xs ring-1 ring-amber-500/30"
              : "bg-surface-card border-border-warm hover:bg-surface-subtle"
          }`}
        >
          <p className="text-[11px] font-semibold text-amber-600 uppercase">Hidden / Draft</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.inactive}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("out_of_stock")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "out_of_stock"
              ? "bg-error/10 border-error shadow-xs ring-1 ring-error/30"
              : "bg-surface-card border-border-warm hover:bg-surface-subtle"
          }`}
        >
          <p className="text-[11px] font-semibold text-error uppercase">Out of Stock</p>
          <p className="text-2xl font-bold text-error mt-1">{stats.outOfStock}</p>
        </button>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-surface-card p-4 rounded-xl border border-border-warm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search by title, SKU code, or category..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary w-full md:w-48 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categoriesList.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Products Table */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
              <tr>
                <th className="py-3.5 px-4">Product Details</th>
                <th className="py-3.5 px-3">SKU</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3">Selling Price</th>
                <th className="py-3.5 px-3">Stock Status</th>
                <th className="py-3.5 px-3 text-center">Store Visibility</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {filteredProducts.map((p) => {
                const isActive = p.isActive !== false;
                const inStock = p.inStock !== false;
                const baseRegular = p.regularPrice || p.price || 0;
                const effectivePrice = p.salePrice && p.salePrice < baseRegular ? p.salePrice : (p.price || baseRegular);
                const hasDiscount = p.salePrice && p.salePrice < baseRegular;

                return (
                  <tr key={p.id} className="hover:bg-surface-subtle/50 transition-colors">
                    {/* Item photo and name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-surface-warm relative overflow-hidden shrink-0 border border-border-warm shadow-2xs">
                          {p.images?.[0]?.url && (
                            <img
                              src={p.images[0].url}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="max-w-xs">
                          <p className="font-bold text-primary truncate hover:text-bamboo-tan transition-colors">
                            {p.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {p.isFeatured && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 text-[10px] font-bold">
                                ★ Featured
                              </span>
                            )}
                            {p.isFlashSale && (
                              <span className="px-1.5 py-0.2 rounded bg-error/10 text-error text-[10px] font-bold">
                                ⚡ Flash
                              </span>
                            )}
                            {p.isCombo && (
                              <span className="px-1.5 py-0.2 rounded bg-secondary/10 text-secondary text-[10px] font-bold">
                                🎁 Combo
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* SKU */}
                    <td className="py-3.5 px-3 font-mono text-[11px] text-muted-olive">{p.sku}</td>

                    {/* Category */}
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-0.5 items-start">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-primary/10 text-primary font-semibold">
                          {p.categoryName || p.categorySlug.replace(/-/g, " ")}
                        </span>
                        {p.subCategoryName && (
                          <span className="text-[10px] text-muted-olive truncate max-w-[130px]">
                            ↳ {p.subCategoryName}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-3">
                      <div>
                        <p className="font-bold text-primary">{formatPrice(effectivePrice)}</p>
                        {hasDiscount && (
                          <p className="text-[10px] text-muted-olive line-through">
                            {formatPrice(baseRegular)}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Stock Toggle Badge */}
                    <td className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p.id, inStock)}
                        title="Click to toggle Stock Status"
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all border ${
                          inStock
                            ? "bg-success-leaf/10 text-success-leaf border-success-leaf/30 hover:bg-success-leaf/20"
                            : "bg-error/10 text-error border-error/30 hover:bg-error/20"
                        }`}
                      >
                        {inStock ? `In Stock (${p.stockQuantity})` : "Out of Stock"}
                      </button>
                    </td>

                    {/* One-Click Store Visibility Switch */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p.id, isActive)}
                        title={isActive ? "Product is Live (Click to Hide)" : "Product is Hidden (Click to Make Live)"}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all border shadow-2xs ${
                          isActive
                            ? "bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-600"
                            : "bg-neutral-200 text-neutral-600 border-neutral-300 hover:bg-neutral-300"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {isActive ? "visibility" : "visibility_off"}
                        </span>
                        <span>{isActive ? "Live" : "Draft"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          title="Edit Product"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-lg text-error hover:bg-error/10 transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-olive">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <span className="material-symbols-outlined text-[36px] text-muted-olive/50">inventory</span>
                      <p className="font-semibold text-sm">No products found</p>
                      <p className="text-xs">Try adjusting your search terms or filter settings.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. ADD / EDIT PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-surface-card rounded-2xl border border-border-warm max-w-2xl w-full p-5 sm:p-7 shadow-2xl space-y-5 my-6 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border-warm pb-3 shrink-0">
              <div>
                <h3 className="font-headline-sm text-lg sm:text-xl font-bold text-primary">
                  {editingProduct ? "✏️ Edit Product Details" : "➕ Add New Product to Store"}
                </h3>
                <p className="text-xs text-muted-olive mt-0.5">
                  Set regular price and optional sale offer. Required fields are marked with (*).
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-subtle hover:bg-surface-warm flex items-center justify-center text-muted-olive hover:text-primary cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Simple Step Navigation Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-surface-subtle p-1.5 rounded-xl border border-border-warm/60 shrink-0">
              <button
                type="button"
                onClick={() => setActiveFormTab("basics")}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate text-center ${
                  activeFormTab === "basics"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-olive hover:text-primary"
                }`}
              >
                1. Basic Info
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab("variants")}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate text-center ${
                  activeFormTab === "variants"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-olive hover:text-primary"
                }`}
              >
                2. Size & Color {formData.variants && formData.variants.length > 0 && `(${formData.variants.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab("media_stock")}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate text-center ${
                  activeFormTab === "media_stock"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-olive hover:text-primary"
                }`}
              >
                3. Photo & Stock
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab("details_deals")}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate text-center ${
                  activeFormTab === "details_deals"
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-olive hover:text-primary"
                }`}
              >
                4. Features & Deals
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveProduct} className="overflow-y-auto space-y-4 pr-1 text-xs flex-1">
              {/* TAB 1: BASIC INFO & PRICING */}
              {activeFormTab === "basics" && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-primary mb-1">Product Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Silicone Baby Feeding Bowl Set"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  {/* Categories */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface-subtle p-3.5 rounded-xl border border-border-warm/60">
                    <div>
                      <label className="block font-bold text-primary mb-1">Main Category *</label>
                      <select
                        value={formData.categorySlug}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-card text-xs font-semibold cursor-pointer"
                      >
                        {categoriesList.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-primary mb-1">Subcategory (Optional)</label>
                      <select
                        value={formData.subCategorySlug}
                        onChange={(e) => setFormData({ ...formData, subCategorySlug: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-card text-xs cursor-pointer"
                      >
                        <option value="">-- None / Main Only --</option>
                        {availableSubcategories.map((sub) => (
                          <option key={sub.id} value={sub.slug}>
                            {sub.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Pricing (Regular Price & Optional Sale Price) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-primary mb-1">
                        Regular Price (MRP) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="e.g. 1250"
                        value={formData.regularPrice || ""}
                        onChange={(e) => setFormData({ ...formData, regularPrice: Number(e.target.value) })}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-primary"
                      />
                      <span className="text-[10px] text-muted-olive mt-0.5 block">Standard retail price</span>
                    </div>

                    <div>
                      <label className="block font-bold text-primary mb-1">
                        Sale Price (Offer)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="Leave empty if no offer"
                        value={formData.salePrice || ""}
                        onChange={(e) => setFormData({ ...formData, salePrice: Number(e.target.value) })}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold text-emerald-700"
                      />
                      <span className="text-[10px] text-muted-olive mt-0.5 block">Customer discount price</span>
                    </div>

                    <div>
                      <label className="block font-bold text-primary mb-1">SKU Inventory Code</label>
                      <input
                        type="text"
                        placeholder="e.g. SG-1042"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                      />
                      <span className="text-[10px] text-muted-olive mt-0.5 block">Unique barcode code</span>
                    </div>
                  </div>

                  {/* Auto Calculated Discount Badge */}
                  {formData.salePrice > 0 && formData.salePrice < formData.regularPrice && (
                    <div className="p-2.5 rounded-xl bg-success-leaf/10 border border-success-leaf/20 text-success-leaf flex items-center justify-between text-xs">
                      <span>✓ Active Discount on Store:</span>
                      <strong className="font-bold">
                        {Math.round(((formData.regularPrice - formData.salePrice) / formData.regularPrice) * 100)}% OFF (Save ৳{formData.regularPrice - formData.salePrice})
                      </strong>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: OPTIONS & VARIANTS (Size + Color combinations with smart pricing) */}
              {activeFormTab === "variants" && (
                <div className="space-y-4">
                  {/* Enable Variants Checkbox */}
                  <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm flex items-center justify-between">
                    <div>
                      <span className="font-bold text-primary block">Multi-Option Product (Size & Color)</span>
                      <span className="text-[11px] text-muted-olive">
                        Enable if this product comes in different colors, sizes, or capacities.
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.hasVariants}
                        onChange={(e) => setFormData({ ...formData, hasVariants: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  {formData.hasVariants && (
                    <div className="space-y-4">
                      {/* 1. Define Option Types (e.g. Color, Size) */}
                      <div className="p-4 rounded-xl bg-surface-card border border-border-warm space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-primary">1. Define Options (e.g. Color, Size):</p>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              placeholder="New Option (e.g. Color, Size, Volume)"
                              value={newOptionName}
                              onChange={(e) => setNewOptionName(e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-border-warm bg-surface-subtle text-xs"
                            />
                            <button
                              type="button"
                              onClick={handleAddOptionGroup}
                              className="px-3 py-1.5 rounded-lg bg-primary text-white font-bold text-xs cursor-pointer hover:bg-forest-deep transition-colors"
                            >
                              + Add Option
                            </button>
                          </div>
                        </div>

                        {/* List of Defined Options */}
                        <div className="space-y-3">
                          {formData.options.map((opt, optIdx) => (
                            <div key={optIdx} className="p-3 rounded-lg bg-surface-subtle border border-border-warm/80 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-primary text-xs uppercase tracking-wider">
                                  Option: {opt.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveOptionGroup(optIdx)}
                                  className="text-[11px] text-error hover:underline cursor-pointer font-semibold"
                                >
                                  Remove
                                </button>
                              </div>

                              {/* Value Chips */}
                              <div className="flex flex-wrap items-center gap-1.5">
                                {opt.values.map((val: string, valIdx: number) => (
                                  <span
                                    key={valIdx}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-card border border-border-warm text-xs font-medium text-primary shadow-2xs"
                                  >
                                    <span>{val}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveOptionValue(optIdx, valIdx)}
                                      className="text-muted-olive hover:text-error ml-1 font-bold"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}

                                {/* Add Value Input */}
                                <div className="inline-flex items-center gap-1">
                                  <input
                                    type="text"
                                    placeholder={`Add ${opt.name} value...`}
                                    value={newOptionValueInputs[optIdx] || ""}
                                    onChange={(e) =>
                                      setNewOptionValueInputs({ ...newOptionValueInputs, [optIdx]: e.target.value })
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddOptionValue(optIdx);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-md border border-border-warm bg-surface-card text-xs w-36"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAddOptionValue(optIdx)}
                                    className="px-2 py-1 rounded-md bg-secondary text-on-secondary font-bold text-xs cursor-pointer hover:bg-secondary/90"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Generator Trigger */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={handleGenerateVariantCombinations}
                            className="w-full py-2.5 px-4 rounded-xl bg-forest-deep text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-forest-deep/90 shadow-xs cursor-pointer transition-all active:scale-[0.99]"
                          >
                            <span className="material-symbols-outlined text-[16px]">sync_alt</span>
                            <span>⚡ Generate All Size & Color Combinations</span>
                          </button>
                        </div>
                      </div>

                      {/* 2. Generated Combinations Table with Smart Pricing */}
                      {formData.variants && formData.variants.length > 0 && (
                        <div className="p-4 rounded-xl bg-surface-card border border-border-warm space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-warm pb-2.5">
                            <div>
                              <p className="font-bold text-primary">2. Variant Combinations ({formData.variants.length})</p>
                              <span className="text-[11px] text-muted-olive">
                                Default prices are automatically inherited from base Regular Price (৳{formData.regularPrice}). Edit any variant that costs different.
                              </span>
                            </div>

                            {/* Quick Bulk Price / Stock Tools */}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={handleApplyBasePricesToAll}
                                title="Reset all variants to default regular & sale prices"
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 border border-emerald-500/30 font-bold text-[11px] hover:bg-emerald-500/20 cursor-pointer"
                              >
                                🔄 Copy Base Price (৳{formData.regularPrice})
                              </button>

                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  placeholder="৳ All"
                                  value={bulkPriceInput}
                                  onChange={(e) => setBulkPriceInput(e.target.value)}
                                  className="w-16 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={handleApplyBulkPrice}
                                  className="px-2 py-1 rounded bg-primary text-white text-[11px] font-bold cursor-pointer hover:bg-forest-deep"
                                >
                                  Set Price
                                </button>
                              </div>

                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  placeholder="Qty All"
                                  value={bulkStockInput}
                                  onChange={(e) => setBulkStockInput(e.target.value)}
                                  className="w-16 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={handleApplyBulkStock}
                                  className="px-2 py-1 rounded bg-secondary text-white text-[11px] font-bold cursor-pointer hover:bg-secondary/90"
                                >
                                  Set Qty
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Variants Table */}
                          <div className="overflow-x-auto max-h-72 overflow-y-auto border border-border-warm rounded-lg">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead className="bg-surface-subtle text-[11px] text-muted-olive uppercase font-bold sticky top-0 border-b border-border-warm z-10">
                                <tr>
                                  <th className="py-2 px-3">Variant</th>
                                  <th className="py-2 px-2">SKU</th>
                                  <th className="py-2 px-2">Regular (MRP ৳)</th>
                                  <th className="py-2 px-2">Sale (Offer ৳)</th>
                                  <th className="py-2 px-2">Stock</th>
                                  <th className="py-2 px-2 text-center">Status</th>
                                  <th className="py-2 px-2 text-center">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border-warm bg-surface-card">
                                {formData.variants.map((v, vIdx) => (
                                  <tr key={vIdx} className="hover:bg-surface-subtle/50">
                                    <td className="py-2 px-3 font-bold text-primary whitespace-nowrap">
                                      {v.name}
                                    </td>
                                    <td className="py-2 px-2">
                                      <input
                                        type="text"
                                        value={v.sku}
                                        onChange={(e) => handleUpdateVariantRow(vIdx, "sku", e.target.value)}
                                        className="w-28 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px] font-mono"
                                      />
                                    </td>
                                    <td className="py-2 px-2">
                                      <input
                                        type="number"
                                        value={v.regularPrice || ""}
                                        placeholder={String(formData.regularPrice || 0)}
                                        onChange={(e) =>
                                          handleUpdateVariantRow(vIdx, "regularPrice", Number(e.target.value))
                                        }
                                        className="w-20 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px] font-bold text-primary"
                                      />
                                    </td>
                                    <td className="py-2 px-2">
                                      <input
                                        type="number"
                                        value={v.salePrice || ""}
                                        placeholder="Optional offer"
                                        onChange={(e) =>
                                          handleUpdateVariantRow(
                                            vIdx,
                                            "salePrice",
                                            e.target.value ? Number(e.target.value) : undefined
                                          )
                                        }
                                        className="w-20 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px] font-bold text-emerald-700"
                                      />
                                    </td>
                                    <td className="py-2 px-2">
                                      <input
                                        type="number"
                                        value={v.stockQuantity}
                                        onChange={(e) =>
                                          handleUpdateVariantRow(vIdx, "stockQuantity", Number(e.target.value))
                                        }
                                        className="w-16 px-1.5 py-1 rounded border border-border-warm bg-surface-subtle text-[11px]"
                                      />
                                    </td>
                                    <td className="py-2 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateVariantRow(vIdx, "isActive", !v.isActive)}
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                          v.isActive !== false
                                            ? "bg-emerald-500/10 text-emerald-700"
                                            : "bg-neutral-200 text-neutral-600"
                                        }`}
                                      >
                                        {v.isActive !== false ? "Active" : "Disabled"}
                                      </button>
                                    </td>
                                    <td className="py-2 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveVariantRow(vIdx)}
                                        className="text-error hover:text-error/80 cursor-pointer font-bold text-xs"
                                        title="Delete this variant"
                                      >
                                        ×
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: MEDIA & STOCK */}
              {activeFormTab === "media_stock" && (
                <div className="space-y-4">
                  {/* Image Upload Box */}
                  <div>
                    <label className="block font-bold text-primary mb-1">Main Cover Photo *</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start">
                      {formData.imageUrl && (
                        <div className="w-24 h-24 rounded-xl border border-border-warm overflow-hidden bg-surface-warm shrink-0 shadow-2xs relative">
                          <img
                            src={formData.imageUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 space-y-2 w-full">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter image URL or upload from phone/PC..."
                            value={formData.imageUrl}
                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                            className="flex-1 px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                          />
                          <label className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep flex items-center gap-1.5 shrink-0 shadow-xs active:scale-95 transition-all">
                            {isUploadingImage ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <span className="material-symbols-outlined text-[18px]">upload</span>
                            )}
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleFileUpload}
                            />
                          </label>
                        </div>
                        <p className="text-[11px] text-muted-olive">
                          Supports PNG, JPG, WebP. First image is automatically displayed as the main product thumbnail.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stock & Material */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block font-bold text-primary mb-1">Stock Quantity Available *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.stockQuantity}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            stockQuantity: Number(e.target.value),
                            inStock: Number(e.target.value) > 0,
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-primary mb-1">Material Specification</label>
                      <input
                        type="text"
                        placeholder="e.g. Food-Grade Silicone / Stainless Steel 304"
                        value={formData.material}
                        onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                      />
                    </div>
                  </div>

                  {/* Visibility Toggles in Modal */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-surface-subtle border border-border-warm">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-4 h-4 rounded text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-bold text-primary block">Active on Storefront</span>
                        <span className="text-[11px] text-muted-olive">If unchecked, product is saved as hidden draft.</span>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.inStock}
                        onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                        className="w-4 h-4 rounded text-primary focus:ring-primary"
                      />
                      <div>
                        <span className="font-bold text-primary block">In-Stock Available</span>
                        <span className="text-[11px] text-muted-olive">Customers can place order right away.</span>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 3: HIGHLIGHTS, DETAILS & DEALS */}
              {activeFormTab === "details_deals" && (
                <div className="space-y-4">
                  {/* Feature Chips Builder */}
                  <div>
                    <label className="block font-bold text-primary mb-1">Key Highlights (Bullet Points)</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="e.g. 100% Leak-Proof Seal"
                        value={formData.newFeatureInput}
                        onChange={(e) => setFormData({ ...formData, newFeatureInput: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddFeature();
                          }
                        }}
                        className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddFeature}
                        className="px-3 py-2 rounded-xl bg-primary text-white font-bold text-xs cursor-pointer hover:bg-forest-deep"
                      >
                        + Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {formData.features.map((f, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-warm border border-border-warm text-xs text-primary font-medium"
                        >
                          <span>✓ {f}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(idx)}
                            className="text-muted-olive hover:text-error cursor-pointer font-bold ml-1"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Deals & Promo Flags */}
                  <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                    <p className="font-bold text-primary">Special Promotion Placement:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-surface-card border border-border-warm">
                        <input
                          type="checkbox"
                          checked={formData.isFeatured}
                          onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                          className="w-3.5 h-3.5 rounded text-primary"
                        />
                        <span className="font-semibold text-[11px]">★ Featured</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-surface-card border border-border-warm">
                        <input
                          type="checkbox"
                          checked={formData.isFlashSale}
                          onChange={(e) => setFormData({ ...formData, isFlashSale: e.target.checked })}
                          className="w-3.5 h-3.5 rounded text-primary"
                        />
                        <span className="font-semibold text-[11px]">⚡ Flash Sale</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-surface-card border border-border-warm">
                        <input
                          type="checkbox"
                          checked={formData.isCombo}
                          onChange={(e) => setFormData({ ...formData, isCombo: e.target.checked })}
                          className="w-3.5 h-3.5 rounded text-primary"
                        />
                        <span className="font-semibold text-[11px]">🎁 Combo Offer</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-surface-card border border-border-warm">
                        <input
                          type="checkbox"
                          checked={formData.isClearance}
                          onChange={(e) => setFormData({ ...formData, isClearance: e.target.checked })}
                          className="w-3.5 h-3.5 rounded text-primary"
                        />
                        <span className="font-semibold text-[11px]">🏷️ Clearance</span>
                      </label>
                    </div>

                    {/* Conditional Flash Sale Price Input */}
                    {formData.isFlashSale && (
                      <div className="p-3 bg-error/5 border border-error/20 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-error mb-1">⚡ Flash Sale Price (৳)</label>
                          <input
                            type="number"
                            placeholder="Special flash price"
                            value={formData.flashSalePrice || ""}
                            onChange={(e) => setFormData({ ...formData, flashSalePrice: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-lg border border-error/30 bg-surface-card text-xs font-bold text-error"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-primary mb-1">Countdown End Date</label>
                          <input
                            type="datetime-local"
                            value={formData.flashSaleEndsAt}
                            onChange={(e) => setFormData({ ...formData, flashSaleEndsAt: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-border-warm bg-surface-card text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* Conditional Clearance Price Input */}
                    {formData.isClearance && (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                        <label className="block font-bold text-amber-700 mb-1">🏷️ Stock Clearance Markdown Price (৳)</label>
                        <input
                          type="number"
                          placeholder="Final clearance markdown price"
                          value={formData.clearancePrice || ""}
                          onChange={(e) => setFormData({ ...formData, clearancePrice: Number(e.target.value) })}
                          className="w-full sm:w-1/2 px-3 py-2 rounded-lg border border-amber-500/30 bg-surface-card text-xs font-bold text-amber-700"
                        />
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block font-bold text-primary mb-1">Product Description</label>
                    <textarea
                      rows={3}
                      placeholder="Full description of the product..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>

                  {/* Care Guide */}
                  <div>
                    <label className="block font-bold text-primary mb-1">Care & Cleaning Guidelines</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Wash with warm soapy water. Dishwasher safe top-rack."
                      value={formData.careGuide}
                      onChange={(e) => setFormData({ ...formData, careGuide: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-border-warm flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border-warm text-muted-olive hover:text-primary font-semibold cursor-pointer"
                >
                  Cancel
                </button>

                <div className="flex items-center gap-2">
                  {activeFormTab !== "basics" && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFormTab(activeFormTab === "details_deals" ? "media_stock" : "basics")
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-border-warm font-semibold text-primary cursor-pointer hover:bg-surface-subtle"
                    >
                      ← Previous
                    </button>
                  )}

                  {activeFormTab !== "details_deals" ? (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFormTab(activeFormTab === "basics" ? "media_stock" : "details_deals")
                      }
                      className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold cursor-pointer hover:bg-forest-deep"
                    >
                      Next Step →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      <span>{editingProduct ? "Save & Update Product" : "Publish Product to Store"}</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
