"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Product, ProductOption, ProductVariant } from "@/types/product";
import { Category } from "@/types/category";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./admin-context";

interface ProductsViewProps {
  initialProducts: Product[];
  initialCategories?: Category[];
}

export function ProductsView({ initialProducts, initialCategories = [] }: ProductsViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categoriesList, setCategoriesList] = useState<Category[]>(initialCategories);

  // View Mode: 'list' | 'form'
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState<Product | null>(null);

  // Quick-Edit Modals for List View (No need to open full Edit page)
  const [quickStockProduct, setQuickStockProduct] = useState<Product | null>(null);
  const [quickStockQty, setQuickStockQty] = useState(0);
  const [quickStockInStock, setQuickStockInStock] = useState(true);
  const [quickFlashProduct, setQuickFlashProduct] = useState<Product | null>(null);
  const [quickFlashEnabled, setQuickFlashEnabled] = useState(true);
  const [quickFlashPrice, setQuickFlashPrice] = useState(0);
  const [quickFlashEndsAt, setQuickFlashEndsAt] = useState("");
  const [quickClearanceProduct, setQuickClearanceProduct] = useState<Product | null>(null);
  const [quickClearanceEnabled, setQuickClearanceEnabled] = useState(true);
  const [quickClearancePrice, setQuickClearancePrice] = useState(0);
  const [isSavingQuick, setIsSavingQuick] = useState(false);

  // Search & Filters for List View
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "draft" | "clearance" | "flash_sale" | "out_of_stock">("all");

  // Form State
  const initialFormState = {
    id: "",
    name: "",
    sku: "",
    categorySlug: initialCategories[0]?.slug || "",
    subCategorySlug: "",
    regularPrice: 1200,
    salePrice: 0,
    stockQuantity: 20,
    inStock: true,
    isActive: true,
    imageUrl: "",
    galleryImages: [] as string[],
    shortDescription: "",
    description: "",
    features: ["100% Food-Grade Safe Material", "Fast Nationwide Delivery"],
    newFeatureText: "",
    // Deals & Clearance
    isClearance: false,
    clearancePrice: 0,
    isFlashSale: false,
    flashSalePrice: 0,
    isFeatured: false,
    isBestSeller: false,
    // Variants
    hasVariants: false,
    options: [] as ProductOption[],
    variants: [] as ProductVariant[],
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [newGalleryUrlInput, setNewGalleryUrlInput] = useState("");
  const [newOptionName, setNewOptionName] = useState("");
  const [newOptionValuesInput, setNewOptionValuesInput] = useState<Record<number, string>>({});

  // Fetch live categories
  useEffect(() => {
    fetch("/api/admin/categories", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories)) {
          setCategoriesList(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Category helpers
  const currentCategory = categoriesList.find((c) => c.slug === formData.categorySlug);
  const availableSubcategories = currentCategory?.subcategories || [];

  const handleCategoryChange = (slug: string) => {
    const cat = categoriesList.find((c) => c.slug === slug);
    const firstSub = cat?.subcategories?.[0]?.slug || "";
    setFormData((prev) => ({
      ...prev,
      categorySlug: slug,
      subCategorySlug: firstSub,
    }));
  };

  // Open Form for Adding New Product
  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormData({
      ...initialFormState,
      sku: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      categorySlug: categoriesList[0]?.slug || "",
      options: [
        { name: "Size", values: ["Small", "Large"] },
      ],
      variants: [],
    });
    setViewMode("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open Form for Editing
  const handleOpenEditForm = (p: Product) => {
    setEditingProduct(p);
    const gallery = p.images && p.images.length > 1 ? p.images.slice(1).map((img) => img.url) : [];

    setFormData({
      id: p.id,
      name: p.name || "",
      sku: p.sku || "",
      categorySlug: p.categorySlug || categoriesList[0]?.slug || "",
      subCategorySlug: p.subCategorySlug || "",
      regularPrice: p.regularPrice || p.price || 0,
      salePrice: p.salePrice || (p.compareAtPrice ? p.price : 0),
      stockQuantity: p.stockQuantity || 0,
      inStock: p.inStock !== false,
      isActive: p.isActive !== false,
      imageUrl: p.images?.[0]?.url || "",
      galleryImages: gallery,
      shortDescription: p.shortDescription || "",
      description: p.description || "",
      features: p.features && p.features.length > 0 ? p.features : ["100% Safe Material"],
      newFeatureText: "",
      isClearance: !!p.isClearance,
      clearancePrice: p.clearancePrice || 0,
      isFlashSale: !!p.isFlashSale,
      flashSalePrice: p.flashSalePrice || 0,
      isFeatured: !!p.isFeatured,
      isBestSeller: !!p.isBestSeller,
      hasVariants: !!p.hasVariants,
      options: p.options && p.options.length > 0 ? p.options : [],
      variants: p.variants && p.variants.length > 0 ? p.variants : [],
    });
    setViewMode("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Duplicate Product
  const handleDuplicate = (p: Product) => {
    setEditingProduct(null);
    const gallery = p.images && p.images.length > 1 ? p.images.slice(1).map((img) => img.url) : [];

    setFormData({
      ...initialFormState,
      name: `${p.name} (Copy)`,
      sku: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
      categorySlug: p.categorySlug || categoriesList[0]?.slug || "",
      subCategorySlug: p.subCategorySlug || "",
      regularPrice: p.regularPrice || p.price || 0,
      salePrice: p.salePrice || 0,
      stockQuantity: p.stockQuantity || 15,
      inStock: p.inStock !== false,
      isActive: true,
      imageUrl: p.images?.[0]?.url || "",
      galleryImages: gallery,
      shortDescription: p.shortDescription || "",
      description: p.description || "",
      features: p.features ? [...p.features] : ["100% Safe Material"],
      newFeatureText: "",
      isClearance: !!p.isClearance,
      clearancePrice: p.clearancePrice || 0,
      isFlashSale: !!p.isFlashSale,
      flashSalePrice: p.flashSalePrice || 0,
      isFeatured: false,
      isBestSeller: false,
      hasVariants: !!p.hasVariants,
      options: p.options ? JSON.parse(JSON.stringify(p.options)) : [],
      variants: p.variants ? JSON.parse(JSON.stringify(p.variants)) : [],
    });
    setViewMode("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotification("success", "Duplicated product draft opened. Ready to edit and save.");
  };

  // 1-Click Visibility & Stock Toggles in List
  const handleToggleActive = async (id: string, current: boolean) => {
    const nextState = !current;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: nextState } : p)));

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: nextState }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", nextState ? "Product is Live" : "Product set to Draft");
      } else {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: current } : p)));
        showNotification("error", "Failed to update status");
      }
    } catch {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: current } : p)));
      showNotification("error", "Network error");
    }
  };

  const handleToggleStock = async (id: string, current: boolean) => {
    const nextState = !current;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inStock: nextState } : p)));

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, inStock: nextState }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", nextState ? "Marked as In Stock" : "Marked as Out of Stock");
      } else {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inStock: current } : p)));
        showNotification("error", "Failed to update stock");
      }
    } catch {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, inStock: current } : p)));
      showNotification("error", "Network error");
    }
  };

  const handleQuickToggle = async (
    id: string,
    field: "isFlashSale" | "isFeatured" | "isClearance" | "isBestSeller",
    current: boolean,
    label: string
  ) => {
    const nextState = !current;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: nextState } : p)));

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, [field]: nextState }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", nextState ? `Added to ${label}` : `Removed from ${label}`);
      } else {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: current } : p)));
        showNotification("error", `Failed to update ${label}`);
      }
    } catch {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: current } : p)));
      showNotification("error", "Network error");
    }
  };

  // --- Quick-Edit Modal Openers & Savers ---
  const openQuickStock = (p: Product) => {
    setQuickStockProduct(p);
    setQuickStockQty(Number(p.stockQuantity) || 0);
    setQuickStockInStock(p.inStock !== false);
  };

  const handleSaveQuickStock = async (overrideInStock?: boolean, overrideQty?: number) => {
    if (!quickStockProduct) return;
    const finalQty = Math.max(0, Math.floor(overrideQty !== undefined ? overrideQty : quickStockQty));
    const finalInStock = overrideInStock !== undefined ? overrideInStock : (finalQty > 0 ? quickStockInStock : false);
    const id = quickStockProduct.id;

    setIsSavingQuick(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, stockQuantity: finalQty, inStock: finalInStock }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, stockQuantity: finalQty, inStock: finalInStock } : p))
        );
        showNotification(
          "success",
          finalInStock ? `Stock updated to ${finalQty}` : "Product marked Out of Stock"
        );
        setQuickStockProduct(null);
      } else {
        showNotification("error", data.message || "Failed to update stock");
      }
    } catch {
      showNotification("error", "Network error while updating stock");
    } finally {
      setIsSavingQuick(false);
    }
  };

  const openQuickFlash = (p: Product) => {
    const base = p.regularPrice || p.price || 0;
    setQuickFlashProduct(p);
    setQuickFlashEnabled(p.isFlashSale ? true : true);
    setQuickFlashPrice(p.flashSalePrice || Math.round(base * 0.85));
    setQuickFlashEndsAt(
      p.flashSaleEndsAt ? new Date(p.flashSaleEndsAt).toISOString().slice(0, 16) : ""
    );
  };

  const handleSaveQuickFlash = async (enabled: boolean) => {
    if (!quickFlashProduct) return;
    const id = quickFlashProduct.id;
    const basePrice = quickFlashProduct.regularPrice || quickFlashProduct.price || 0;

    if (enabled && (!quickFlashPrice || quickFlashPrice <= 0)) {
      showNotification("error", "Please enter a valid Flash Sale price.");
      return;
    }
    if (enabled && basePrice > 0 && quickFlashPrice >= basePrice) {
      showNotification("error", "Flash Sale price should be lower than the regular price.");
      return;
    }

    const payload: Record<string, unknown> = {
      id,
      isFlashSale: enabled,
      flashSalePrice: enabled ? quickFlashPrice : undefined,
      flashSaleEndsAt: enabled && quickFlashEndsAt ? new Date(quickFlashEndsAt).toISOString() : undefined,
    };

    setIsSavingQuick(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isFlashSale: enabled,
                  flashSalePrice: enabled ? quickFlashPrice : undefined,
                  flashSaleEndsAt:
                    enabled && quickFlashEndsAt ? new Date(quickFlashEndsAt).toISOString() : undefined,
                }
              : p
          )
        );
        showNotification("success", enabled ? "Flash Sale updated!" : "Removed from Flash Sale");
        setQuickFlashProduct(null);
      } else {
        showNotification("error", data.message || "Failed to update Flash Sale");
      }
    } catch {
      showNotification("error", "Network error while updating Flash Sale");
    } finally {
      setIsSavingQuick(false);
    }
  };

  const openQuickClearance = (p: Product) => {
    const base = p.regularPrice || p.price || 0;
    setQuickClearanceProduct(p);
    setQuickClearanceEnabled(true);
    setQuickClearancePrice(p.clearancePrice || Math.round(base * 0.75));
  };

  const handleSaveQuickClearance = async (enabled: boolean) => {
    if (!quickClearanceProduct) return;
    const id = quickClearanceProduct.id;
    const basePrice = quickClearanceProduct.regularPrice || quickClearanceProduct.price || 0;

    if (enabled && (!quickClearancePrice || quickClearancePrice <= 0)) {
      showNotification("error", "Please enter a valid Clearance price.");
      return;
    }
    if (enabled && basePrice > 0 && quickClearancePrice >= basePrice) {
      showNotification("error", "Clearance price should be lower than the regular price.");
      return;
    }

    setIsSavingQuick(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          isClearance: enabled,
          clearancePrice: enabled ? quickClearancePrice : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isClearance: enabled,
                  clearancePrice: enabled ? quickClearancePrice : undefined,
                }
              : p
          )
        );
        showNotification("success", enabled ? "Clearance deal updated!" : "Removed from Clearance");
        setQuickClearanceProduct(null);
      } else {
        showNotification("error", data.message || "Failed to update Clearance");
      }
    } catch {
      showNotification("error", "Network error while updating Clearance");
    } finally {
      setIsSavingQuick(false);
    }
  };

  // Image Upload - Cover Photo
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCover(true);
    try {
      const res = await uploadImage(file, "simplegrove/products");
      if (res.success && res.url) {
        setFormData((prev) => ({ ...prev, imageUrl: res.url || "" }));
        showNotification("success", "Cover photo uploaded!");
      } else {
        showNotification("error", "Image upload failed");
      }
    } catch {
      showNotification("error", "Image upload failed");
    } finally {
      setIsUploadingCover(false);
      e.target.value = "";
    }
  };

  // Image Upload - Multiple Gallery Photos
  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGallery(true);
    try {
      const uploadPromises = Array.from(files).map((file) =>
        uploadImage(file, "simplegrove/products")
      );
      const results = await Promise.all(uploadPromises);
      const successfulUrls = results
        .filter((r) => r.success && r.url)
        .map((r) => r.url as string);

      if (successfulUrls.length > 0) {
        setFormData((prev) => {
          if (!prev.imageUrl) {
            return {
              ...prev,
              imageUrl: successfulUrls[0],
              galleryImages: [...prev.galleryImages, ...successfulUrls.slice(1)],
            };
          }
          return {
            ...prev,
            galleryImages: [...prev.galleryImages, ...successfulUrls],
          };
        });
        showNotification(
          "success",
          `Added ${successfulUrls.length} photo${successfulUrls.length > 1 ? "s" : ""} to gallery!`
        );
      } else {
        showNotification("error", "Failed to upload images");
      }
    } catch {
      showNotification("error", "Error uploading images");
    } finally {
      setIsUploadingGallery(false);
      e.target.value = "";
    }
  };

  const handleAddGalleryUrl = () => {
    const url = newGalleryUrlInput.trim();
    if (!url) return;
    if (!formData.imageUrl) {
      setFormData((prev) => ({ ...prev, imageUrl: url }));
    } else {
      setFormData((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, url],
      }));
    }
    setNewGalleryUrlInput("");
    showNotification("success", "Image added to gallery!");
  };

  const handleRemoveGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const handleSetAsCover = (index: number) => {
    setFormData((prev) => {
      const selectedUrl = prev.galleryImages[index];
      const oldCover = prev.imageUrl;
      const newGallery = prev.galleryImages.filter((_, i) => i !== index);
      if (oldCover) {
        newGallery.unshift(oldCover);
      }
      return {
        ...prev,
        imageUrl: selectedUrl,
        galleryImages: newGallery,
      };
    });
    showNotification("success", "Cover photo updated!");
  };

  // Feature Bullet points
  const handleAddFeature = () => {
    if (!formData.newFeatureText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, prev.newFeatureText.trim()],
      newFeatureText: "",
    }));
  };

  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Variant Helpers
  const handleAddOptionGroup = () => {
    if (!newOptionName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      options: [...prev.options, { name: newOptionName.trim(), values: [] }],
    }));
    setNewOptionName("");
  };

  const handleAddOptionValue = (optIdx: number) => {
    const val = (newOptionValuesInput[optIdx] || "").trim();
    if (!val) return;
    setFormData((prev) => {
      const nextOpts = [...prev.options];
      if (!nextOpts[optIdx].values.includes(val)) {
        nextOpts[optIdx].values.push(val);
      }
      return { ...prev, options: nextOpts };
    });
    setNewOptionValuesInput((prev) => ({ ...prev, [optIdx]: "" }));
  };

  const handleRemoveOptionValue = (optIdx: number, valIdx: number) => {
    setFormData((prev) => {
      const nextOpts = [...prev.options];
      nextOpts[optIdx].values.splice(valIdx, 1);
      return { ...prev, options: nextOpts };
    });
  };

  const handleGenerateVariants = () => {
    const validOpts = formData.options.filter((o) => o.values && o.values.length > 0);
    if (validOpts.length === 0) {
      showNotification("error", "Please add at least one option with values (e.g. Size: Small, Large).");
      return;
    }

    const cartesian = (arrays: string[][]): string[][] => {
      return arrays.reduce<string[][]>(
        (acc, curr) => acc.flatMap((x) => curr.map((y) => [...x, y])),
        [[]]
      );
    };

    const combinations = cartesian(validOpts.map((o) => o.values));
    const baseReg = formData.regularPrice || 0;
    const baseSale = formData.salePrice || undefined;

    const newVariants: ProductVariant[] = combinations.map((combo, idx) => {
      const name = combo.join(" / ");
      const optionsMap: Record<string, string> = {};
      validOpts.forEach((opt, optIdx) => {
        optionsMap[opt.name] = combo[optIdx];
      });

      const cleanSuffix = combo
        .map((c) => c.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4))
        .join("-");

      return {
        id: `var-${Date.now()}-${idx}`,
        productId: formData.id || "",
        sku: `${formData.sku || "SG"}-${cleanSuffix || idx + 1}`,
        name,
        regularPrice: baseReg,
        salePrice: baseSale,
        stockQuantity: 10,
        options: optionsMap,
        isActive: true,
      };
    });

    setFormData((prev) => ({
      ...prev,
      hasVariants: true,
      variants: newVariants,
    }));
    showNotification("success", `Generated ${newVariants.length} variants!`);
  };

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
    showNotification("success", `Base price (৳${baseReg}) applied to all variants.`);
  };

  // Save Product (Submit Form)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showNotification("error", "Please enter a product title.");
      return;
    }
    if (!formData.regularPrice || formData.regularPrice <= 0) {
      showNotification("error", "Please enter a regular price.");
      return;
    }

    setIsSaving(true);
    try {
      const catObj = categoriesList.find((c) => c.slug === formData.categorySlug);
      const subObj = catObj?.subcategories?.find((s) => s.slug === formData.subCategorySlug);

      const primaryImg = formData.imageUrl || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80";
      const imagesPayload = [
        { id: `img-${Date.now()}-0`, url: primaryImg, alt: formData.name, isPrimary: true },
        ...formData.galleryImages.map((url, i) => ({
          id: `img-${Date.now()}-${i + 1}`,
          url,
          alt: `${formData.name} - ${i + 2}`,
          isPrimary: false,
        })),
      ];

      const reg = Number(formData.regularPrice);
      const sale = formData.salePrice && Number(formData.salePrice) > 0 ? Number(formData.salePrice) : undefined;
      const flash = formData.isFlashSale && formData.flashSalePrice ? Number(formData.flashSalePrice) : undefined;
      const clearance = formData.isClearance && formData.clearancePrice ? Number(formData.clearancePrice) : undefined;

      // Active computed price
      let effectivePrice = reg;
      if (sale && sale < reg) effectivePrice = sale;
      if (clearance && clearance < effectivePrice) effectivePrice = clearance;
      if (flash && flash < effectivePrice) effectivePrice = flash;

      const payload = {
        ...formData,
        categoryId: catObj?.id || undefined,
        subcategoryId: subObj?.id || undefined,
        categorySlug: catObj?.slug || formData.categorySlug,
        categoryName: catObj?.name || formData.categorySlug,
        subCategorySlug: subObj?.slug || formData.subCategorySlug || undefined,
        subCategoryName: subObj?.name || undefined,
        regularPrice: reg,
        salePrice: sale,
        price: effectivePrice,
        compareAtPrice: effectivePrice < reg ? reg : undefined,
        flashSalePrice: flash,
        clearancePrice: clearance,
        images: imagesPayload,
      };

      if (editingProduct) {
        const res = await fetch("/api/admin/products", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.product) {
          setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
          setViewMode("list");
          showNotification("success", "Product updated successfully!");
        } else {
          showNotification("error", data.message || "Failed to update product");
        }
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.product) {
          setProducts([data.product, ...products]);
          setViewMode("list");
          showNotification("success", "Product published to store!");
        } else {
          showNotification("error", data.message || "Failed to create product");
        }
      }
    } catch {
      showNotification("error", "Server connection error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Action
  const handleDeleteProduct = async () => {
    if (!deleteConfirmProduct) return;
    const { id, name } = deleteConfirmProduct;
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeleteConfirmProduct(null);
        showNotification("success", `"${name}" removed from catalog.`);
      } else {
        showNotification("error", data.message || "Failed to delete product");
      }
    } catch {
      showNotification("error", "Server error while deleting");
    }
  };

  // Filtered Products for List
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
          p.categorySlug.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) {
        return false;
      }
      if (statusFilter === "active" && p.isActive === false) return false;
      if (statusFilter === "draft" && p.isActive !== false) return false;
      if (statusFilter === "clearance" && !p.isClearance) return false;
      if (statusFilter === "flash_sale" && !p.isFlashSale) return false;
      if (statusFilter === "out_of_stock" && p.inStock !== false) return false;

      return true;
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  // ==========================================
  // VIEW MODE: FORM (FULL-PAGE INLINE EDITOR)
  // ==========================================
  if (viewMode === "form") {
    const discountPercent =
      formData.salePrice > 0 && formData.salePrice < formData.regularPrice
        ? Math.round(((formData.regularPrice - formData.salePrice) / formData.regularPrice) * 100)
        : 0;

    return (
      <div className="space-y-3">
        {/* Form Top Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white px-4 py-3 rounded-xl border border-gray-200 shadow-xs sticky top-16 z-20">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-700 cursor-pointer transition-colors"
              title="Back to products list"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-gray-900 leading-tight">
                {editingProduct ? `Edit: ${formData.name || "Product"}` : "Add New Product"}
              </h2>
              <p className="text-[11px] text-gray-500">
                Fill in the details below and click {editingProduct ? "Save Changes" : "Publish Product"}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className="px-3.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveProduct}
              disabled={isSaving}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[15px]">check</span>
                  <span>{editingProduct ? "Save Changes" : "Publish Product"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Compact 2-Column Single-View Form */}
        <form onSubmit={handleSaveProduct} className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT COLUMN: Core Product Info, Pricing, Promos, Features & Variants */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-xs divide-y divide-gray-200">
            {/* 1. Basic Information */}
            <div className="p-4 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Organic Bamboo Baby Blanket"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Short Summary</label>
                  <input
                    type="text"
                    placeholder="One-line highlight shown under title"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 text-xs mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the product, materials, usage, and care instructions..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-900 leading-relaxed focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* 2. Price & Stock (Compact 4-Column Row) */}
            <div className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Price & Stock</h3>
                {discountPercent > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    {discountPercent}% OFF (Saves ৳{formData.regularPrice - formData.salePrice})
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">
                    Regular Price (৳) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="1200"
                    value={formData.regularPrice || ""}
                    onChange={(e) => setFormData({ ...formData, regularPrice: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Offer Price (৳)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={formData.salePrice || ""}
                    onChange={(e) => setFormData({ ...formData, salePrice: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <label className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 cursor-pointer h-[32px]">
                  <span className="text-xs font-semibold text-gray-700">In Stock</span>
                  <input
                    type="checkbox"
                    checked={formData.inStock}
                    onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                </label>
              </div>

              {formData.salePrice > 0 && formData.salePrice >= formData.regularPrice && (
                <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  Offer Price should be lower than Regular Price to show a discount badge.
                </p>
              )}

              {/* Compact Promotions Row */}
              <div className="pt-1.5 flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    formData.isFeatured
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-3.5 h-3.5 rounded text-blue-600"
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    formData.isFlashSale
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.isFlashSale}
                    onChange={(e) => setFormData({ ...formData, isFlashSale: e.target.checked })}
                    className="w-3.5 h-3.5 rounded text-blue-600"
                  />
                  <span>Flash Sale</span>
                </label>

                <label
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    formData.isClearance
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.isClearance}
                    onChange={(e) => setFormData({ ...formData, isClearance: e.target.checked })}
                    className="w-3.5 h-3.5 rounded text-blue-600"
                  />
                  <span>Clearance Sale</span>
                </label>
              </div>

              {(formData.isFlashSale || formData.isClearance) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {formData.isFlashSale && (
                    <div>
                      <label className="block font-semibold text-gray-700 text-[11px] mb-1">Flash Sale Price (৳)</label>
                      <input
                        type="number"
                        placeholder="e.g. 890"
                        value={formData.flashSalePrice || ""}
                        onChange={(e) => setFormData({ ...formData, flashSalePrice: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  )}
                  {formData.isClearance && (
                    <div>
                      <label className="block font-semibold text-gray-700 text-[11px] mb-1">Clearance Price (৳)</label>
                      <input
                        type="number"
                        placeholder="e.g. 750"
                        value={formData.clearancePrice || ""}
                        onChange={(e) => setFormData({ ...formData, clearancePrice: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Key Highlights (Compact) */}
            <div className="p-4 space-y-2.5">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Key Highlights (Bullet Points)</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. 100% BPA-Free Food Grade Silicone"
                  value={formData.newFeatureText}
                  onChange={(e) => setFormData({ ...formData, newFeatureText: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="px-3.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
              {formData.features.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {formData.features.map((f, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 border border-gray-200 text-xs text-gray-800"
                    >
                      <span>{f}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(i)}
                        className="text-gray-400 hover:text-rose-600 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Variants (Sizes & Colors) */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">
                    Variants (Sizes / Colors)
                  </h3>
                  <p className="text-[11px] text-gray-500">Optional — enable if sold in multiple sizes or colors.</p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.hasVariants}
                    onChange={(e) => setFormData({ ...formData, hasVariants: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="text-xs font-semibold text-gray-700">Enable</span>
                </label>
              </div>

              {formData.hasVariants && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Option name (e.g. Size, Color)..."
                      value={newOptionName}
                      onChange={(e) => setNewOptionName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddOptionGroup();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddOptionGroup}
                      className="px-3.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      + Option
                    </button>
                  </div>

                  {formData.options.map((opt, optIdx) => (
                    <div key={optIdx} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-800 text-xs">{opt.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              options: prev.options.filter((_, i) => i !== optIdx),
                            }));
                          }}
                          className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {opt.values.map((val, valIdx) => (
                          <span
                            key={valIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-gray-200 text-xs text-gray-800"
                          >
                            <span>{val}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveOptionValue(optIdx, valIdx)}
                              className="text-gray-400 hover:text-rose-600 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        ))}

                        <div className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            placeholder="Add value..."
                            value={newOptionValuesInput[optIdx] || ""}
                            onChange={(e) => setNewOptionValuesInput({ ...newOptionValuesInput, [optIdx]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddOptionValue(optIdx);
                              }
                            }}
                            className="px-2 py-0.5 rounded-md border border-gray-200 bg-white text-xs w-24 focus:border-blue-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddOptionValue(optIdx)}
                            className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGenerateVariants}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Generate Combinations
                    </button>

                    {formData.variants.length > 0 && (
                      <button
                        type="button"
                        onClick={handleApplyBasePricesToAll}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        Apply Base Price (৳{formData.regularPrice}) to All
                      </button>
                    )}
                  </div>

                  {formData.variants.length > 0 && (
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 font-semibold text-xs text-gray-700 flex items-center justify-between">
                        <span>Variants ({formData.variants.length})</span>
                        <span className="text-[11px] font-normal text-gray-500">Edit price or qty per variant</span>
                      </div>
                      <div className="divide-y divide-gray-200 max-h-56 overflow-y-auto">
                        {formData.variants.map((v, vIdx) => (
                          <div key={vIdx} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0 flex-1">
                              <span className="font-semibold text-gray-900 block truncate">{v.name}</span>
                              <span className="font-mono text-[10px] text-gray-400">{v.sku}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                aria-label="Variant price"
                                placeholder="Price"
                                value={v.regularPrice || ""}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setFormData((prev) => {
                                    const next = [...prev.variants];
                                    next[vIdx] = { ...next[vIdx], regularPrice: val };
                                    return { ...prev, variants: next };
                                  });
                                }}
                                className="w-20 px-2 py-1 rounded-md border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900"
                              />
                              <input
                                type="number"
                                aria-label="Variant stock"
                                placeholder="Qty"
                                value={v.stockQuantity}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setFormData((prev) => {
                                    const next = [...prev.variants];
                                    next[vIdx] = { ...next[vIdx], stockQuantity: val };
                                    return { ...prev, variants: next };
                                  });
                                }}
                                className="w-16 px-2 py-1 rounded-md border border-gray-200 bg-gray-50 text-xs text-gray-900"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    variants: prev.variants.filter((_, i) => i !== vIdx),
                                  }));
                                }}
                                className="p-1 rounded text-gray-400 hover:text-rose-600 cursor-pointer"
                                title="Remove variant"
                              >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Category, Status & Photos */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 shadow-xs divide-y divide-gray-200">
            {/* Organization (Compact 2x2) */}
            <div className="p-4 space-y-2.5">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Category & Status</h3>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Status</label>
                  <select
                    value={formData.isActive ? "active" : "draft"}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === "active" })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold cursor-pointer focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="active">Live</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">SKU Code</label>
                  <input
                    type="text"
                    placeholder="SG-101"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-mono focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 text-xs mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.categorySlug}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold cursor-pointer focus:bg-white focus:border-blue-500 focus:outline-none"
                >
                  {categoriesList.length === 0 && <option value="">No categories yet</option>}
                  {categoriesList.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 text-xs mb-1">Subcategory</label>
                <select
                  value={formData.subCategorySlug}
                  onChange={(e) => setFormData({ ...formData, subCategorySlug: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs cursor-pointer focus:bg-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="">None</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub.id} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Product Photos */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">Product Photos</h3>
                {formData.galleryImages.length > 0 && (
                  <span className="text-[10px] font-semibold text-gray-500">
                    +{formData.galleryImages.length} gallery
                  </span>
                )}
              </div>

              {formData.imageUrl ? (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 group flex items-center justify-center">
                  <img
                    src={formData.imageUrl}
                    alt="Product Cover"
                    className="w-full h-full object-contain p-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, imageUrl: "" })}
                    className="absolute top-2 right-2 px-2 py-1 rounded-md bg-white/95 border border-gray-200 text-rose-600 hover:bg-rose-50 cursor-pointer text-[11px] font-semibold shadow-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="w-full h-24 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center p-2 text-center text-gray-400 bg-gray-50">
                  <span className="material-symbols-outlined text-[22px]">add_photo_alternate</span>
                  <p className="text-[11px] font-medium mt-0.5">No cover photo</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5">
                  {isUploadingCover ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[15px]">upload</span>
                      <span>{formData.imageUrl ? "Replace Cover Photo" : "Upload Cover Photo"}</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                </label>

                <input
                  type="text"
                  placeholder="Or paste cover image URL..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-mono focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Additional Gallery */}
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">
                    Gallery Photos ({formData.galleryImages.length})
                  </span>
                  <label className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer">
                    {isUploadingGallery ? "Uploading..." : "+ Upload Multiple"}
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleGalleryUpload}
                    />
                  </label>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Paste gallery image URL..."
                    value={newGalleryUrlInput}
                    onChange={(e) => setNewGalleryUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    className="flex-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-mono focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-2.5 py-1 rounded-lg bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>

                {formData.galleryImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1 bg-gray-50 rounded-lg border border-gray-200">
                    {formData.galleryImages.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-md overflow-hidden border border-gray-200 bg-white group"
                      >
                        <img
                          src={url}
                          alt={`Gallery ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                          <button
                            type="button"
                            onClick={() => handleSetAsCover(idx)}
                            className="w-full py-0.5 rounded bg-white text-gray-900 text-[9px] font-bold cursor-pointer"
                          >
                            Set Cover
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            className="w-full py-0.5 rounded bg-rose-600 text-white text-[9px] font-bold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // VIEW MODE: LIST (CATALOG TABLE & CARDS)
  // ==========================================
  return (
    <div className="space-y-4">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900">Products</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
              {products.length} items
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Add new items, upload photos, update prices or stock, and manage product options easily.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddForm}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Product</span>
        </button>
      </div>

      {/* 2. Unified Search & Filter Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col sm:flex-row gap-2.5 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search products by title, SKU, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:border-blue-500 focus:outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:w-40 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium cursor-pointer focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categoriesList.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="flex-1 sm:w-36 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium cursor-pointer focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Live</option>
            <option value="draft">Drafts</option>
            <option value="clearance">Clearance</option>
            <option value="flash_sale">Flash Sale</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* 3. Products List View */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden">
        {/* Desktop Data Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold">
              <tr>
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Price</th>
                <th className="py-2.5 px-3">Stock</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((p) => {
                const isActive = p.isActive !== false;
                const inStock = p.inStock !== false;
                const regular = p.regularPrice || p.price || 0;
                const effectivePrice = p.price || (p.salePrice && p.salePrice < regular ? p.salePrice : regular);
                const hasDiscount = effectivePrice < regular;

                return (
                  <tr key={p.id} className="hover:bg-surface-subtle/50 transition-colors">
                    {/* Image & Title */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surface-subtle overflow-hidden shrink-0 border border-border-warm">
                          {p.images?.[0]?.url ? (
                            <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-olive">
                              <span className="material-symbols-outlined text-[18px]">image</span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <p className="font-bold text-gray-900 truncate">
                            {p.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-1 mt-1 text-[10px]">
                            {p.hasVariants && p.variants && p.variants.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-semibold">
                                {p.variants.length} Variants
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => openQuickFlash(p)}
                              title="Set Flash Sale price & timer"
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer transition-colors ${
                                p.isFlashSale
                                  ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                                  : "bg-white text-gray-400 border-dashed border-gray-300 hover:text-rose-600 hover:border-rose-300"
                              }`}
                            >
                              {p.isFlashSale
                                ? `⚡ Flash${p.flashSalePrice ? ` · ${formatPrice(p.flashSalePrice)}` : ""}`
                                : "+ Flash"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickToggle(p.id, "isFeatured", !!p.isFeatured, "Featured")}
                              title="Click to toggle Featured"
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer transition-colors ${
                                p.isFeatured
                                  ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                                  : "bg-white text-gray-400 border-dashed border-gray-300 hover:text-amber-600 hover:border-amber-300"
                              }`}
                            >
                              {p.isFeatured ? "★ Featured" : "+ Featured"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openQuickClearance(p)}
                              title="Set Clearance price"
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer transition-colors ${
                                p.isClearance
                                  ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                  : "bg-white text-gray-400 border-dashed border-gray-300 hover:text-blue-600 hover:border-blue-300"
                              }`}
                            >
                              {p.isClearance
                                ? `Clearance${p.clearancePrice ? ` · ${formatPrice(p.clearancePrice)}` : ""}`
                                : "+ Clearance"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* SKU */}
                    <td className="py-3 px-3 font-mono text-[11px] text-muted-olive">{p.sku}</td>

                    {/* Category */}
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-[11px] font-medium text-primary">
                        {p.categoryName || p.categorySlug.replace(/-/g, " ")}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-3">
                      <div className="font-semibold">
                        <span className="text-primary">{formatPrice(effectivePrice)}</span>
                        {hasDiscount && (
                          <span className="text-[10px] text-muted-olive line-through ml-1.5">
                            {formatPrice(regular)}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Stock Pill (Opens Quick Stock Manager) */}
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => openQuickStock(p)}
                        title="Click to add/reduce stock or mark Out of Stock"
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-all border inline-flex items-center gap-1 ${
                          inStock
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                        }`}
                      >
                        <span>{inStock ? `In Stock (${p.stockQuantity})` : "Out of Stock"}</span>
                      </button>
                    </td>

                    {/* Live / Draft Switch */}
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p.id, isActive)}
                        title={isActive ? "Live (Click to Draft)" : "Draft (Click to make Live)"}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-all border ${
                          isActive
                            ? "bg-primary text-white border-primary"
                            : "bg-surface-subtle text-muted-olive border-border-warm hover:text-primary"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span>{isActive ? "Live" : "Draft"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          title="View on store"
                          className="p-1 rounded text-muted-olive hover:text-primary hover:bg-surface-subtle"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(p)}
                          title="Duplicate Product"
                          className="p-1 rounded text-muted-olive hover:text-primary hover:bg-surface-subtle cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditForm(p)}
                          title="Edit"
                          className="p-1 rounded text-primary hover:bg-primary/10 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmProduct(p)}
                          title="Delete"
                          className="p-1 rounded text-error hover:bg-error/10 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-olive">
                    No products found. Try a different search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Cards */}
        <div className="block md:hidden divide-y divide-border-warm">
          {filteredProducts.map((p) => {
            const isActive = p.isActive !== false;
            const inStock = p.inStock !== false;
            const regular = p.regularPrice || p.price || 0;
            const effectivePrice = p.price || (p.salePrice && p.salePrice < regular ? p.salePrice : regular);
            const hasDiscount = effectivePrice < regular;

            return (
              <div key={p.id} className="p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg bg-surface-subtle overflow-hidden shrink-0 border border-border-warm">
                    {p.images?.[0]?.url && (
                      <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono text-muted-olive">{p.sku}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p.id, isActive)}
                        className={`px-2 py-0.2 rounded-full text-[9px] font-bold border ${
                          isActive
                            ? "bg-primary text-white border-primary"
                            : "bg-surface-subtle text-muted-olive border-border-warm"
                        }`}
                      >
                        {isActive ? "Live" : "Draft"}
                      </button>
                    </div>

                    <p className="font-bold text-primary text-xs truncate mt-0.5">{p.name}</p>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-bold text-gray-900 text-xs">{formatPrice(effectivePrice)}</span>
                      {hasDiscount && (
                        <span className="text-[10px] text-gray-400 line-through">
                          {formatPrice(regular)}
                        </span>
                      )}
                    </div>

                    {/* Quick 1-Click Toggles (Mobile) */}
                    <div className="flex flex-wrap items-center gap-1 mt-1.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => openQuickFlash(p)}
                        className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer ${
                          p.isFlashSale
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-white text-gray-400 border-dashed border-gray-300"
                        }`}
                      >
                        {p.isFlashSale ? `⚡ Flash${p.flashSalePrice ? ` · ${formatPrice(p.flashSalePrice)}` : ""}` : "+ Flash"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(p.id, "isFeatured", !!p.isFeatured, "Featured")}
                        className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer ${
                          p.isFeatured
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-white text-gray-400 border-dashed border-gray-300"
                        }`}
                      >
                        {p.isFeatured ? "★ Featured" : "+ Featured"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuickClearance(p)}
                        className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer ${
                          p.isClearance
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-white text-gray-400 border-dashed border-gray-300"
                        }`}
                      >
                        {p.isClearance ? `Clearance${p.clearancePrice ? ` · ${formatPrice(p.clearancePrice)}` : ""}` : "+ Clearance"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border-warm/60">
                  <button
                    type="button"
                    onClick={() => openQuickStock(p)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer ${
                      inStock
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {inStock ? `In Stock (${p.stockQuantity})` : "Out of Stock"}
                  </button>

                  <div className="flex items-center gap-1">
                    <Link
                      href={`/products/${p.slug}`}
                      target="_blank"
                      className="p-1.5 rounded-lg text-muted-olive hover:bg-surface-subtle"
                    >
                      <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(p)}
                      className="p-1.5 rounded-lg text-muted-olive hover:bg-surface-subtle"
                    >
                      <span className="material-symbols-outlined text-[16px]">content_copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditForm(p)}
                      className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-bold text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmProduct(p)}
                      className="p-1.5 rounded-lg text-error hover:bg-error/10"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="p-8 text-center text-muted-olive text-xs">
              No products found.
            </div>
          )}
        </div>
      </div>

      {/* Quick Stock Adjustment Modal */}
      {quickStockProduct && (
        <div
          onClick={() => setQuickStockProduct(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-gray-200 max-w-sm w-full p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="min-w-0">
                <h4 className="font-bold text-gray-900 text-sm">Manage Stock</h4>
                <p className="text-xs text-gray-500 truncate mt-0.5">{quickStockProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickStockProduct(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Stepper + Input */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-700">Stock Quantity</label>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(0, quickStockQty - 1);
                    setQuickStockQty(next);
                    if (next === 0) setQuickStockInStock(false);
                  }}
                  className="w-10 h-10 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-lg font-bold text-gray-700 cursor-pointer"
                >
                  −
                </button>
                <input
                  type="number"
                  min={0}
                  value={quickStockQty}
                  onChange={(e) => {
                    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                    setQuickStockQty(val);
                    setQuickStockInStock(val > 0);
                  }}
                  className="w-24 h-10 text-center rounded-lg border border-gray-200 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = quickStockQty + 1;
                    setQuickStockQty(next);
                    setQuickStockInStock(true);
                  }}
                  className="w-10 h-10 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-lg font-bold text-gray-700 cursor-pointer"
                >
                  +
                </button>
              </div>

              {/* Quick +/- Chips */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {[-10, -5, 5, 10, 25].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => {
                      const next = Math.max(0, quickStockQty + delta);
                      setQuickStockQty(next);
                      setQuickStockInStock(next > 0);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                      delta < 0
                        ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveQuickStock(false, 0)}
                  disabled={isSavingQuick}
                  className="flex-1 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Mark Out of Stock
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveQuickStock()}
                  disabled={isSavingQuick}
                  className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSavingQuick ? "Saving..." : "Save Stock"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Flash Sale Modal */}
      {quickFlashProduct && (
        <div
          onClick={() => setQuickFlashProduct(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-gray-200 max-w-sm w-full p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="min-w-0">
                <h4 className="font-bold text-gray-900 text-sm">⚡ Flash Sale Settings</h4>
                <p className="text-xs text-gray-500 truncate mt-0.5">{quickFlashProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickFlashProduct(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
              <span className="text-gray-500">Regular Price:</span>
              <span className="font-bold text-gray-900">
                {formatPrice(quickFlashProduct.regularPrice || quickFlashProduct.price || 0)}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-700">Flash Sale Price (৳) *</label>
                  {(() => {
                    const base = quickFlashProduct.regularPrice || quickFlashProduct.price || 0;
                    const pct = base > 0 && quickFlashPrice > 0 && quickFlashPrice < base
                      ? Math.round(((base - quickFlashPrice) / base) * 100)
                      : 0;
                    return pct > 0 ? (
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                        -{pct}% OFF
                      </span>
                    ) : null;
                  })()}
                </div>
                <input
                  type="number"
                  min={1}
                  value={quickFlashPrice}
                  onChange={(e) => setQuickFlashPrice(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Ends At <span className="font-normal text-gray-400">(Optional countdown)</span>
                </label>
                <input
                  type="datetime-local"
                  value={quickFlashEndsAt}
                  onChange={(e) => setQuickFlashEndsAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
              {quickFlashProduct.isFlashSale && (
                <button
                  type="button"
                  onClick={() => handleSaveQuickFlash(false)}
                  disabled={isSavingQuick}
                  className="px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveQuickFlash(true)}
                disabled={isSavingQuick}
                className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isSavingQuick ? "Saving..." : quickFlashProduct.isFlashSale ? "Update Flash Sale" : "Enable Flash Sale"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Clearance Modal */}
      {quickClearanceProduct && (
        <div
          onClick={() => setQuickClearanceProduct(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-gray-200 max-w-sm w-full p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="min-w-0">
                <h4 className="font-bold text-gray-900 text-sm">🏷️ Clearance Price</h4>
                <p className="text-xs text-gray-500 truncate mt-0.5">{quickClearanceProduct.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickClearanceProduct(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
              <span className="text-gray-500">Regular Price:</span>
              <span className="font-bold text-gray-900">
                {formatPrice(quickClearanceProduct.regularPrice || quickClearanceProduct.price || 0)}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">Clearance Price (৳) *</label>
                {(() => {
                  const base = quickClearanceProduct.regularPrice || quickClearanceProduct.price || 0;
                  const pct = base > 0 && quickClearancePrice > 0 && quickClearancePrice < base
                    ? Math.round(((base - quickClearancePrice) / base) * 100)
                    : 0;
                  return pct > 0 ? (
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                      -{pct}% OFF
                    </span>
                  ) : null;
                })()}
              </div>
              <input
                type="number"
                min={1}
                value={quickClearancePrice}
                onChange={(e) => setQuickClearancePrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
              {quickClearanceProduct.isClearance && (
                <button
                  type="button"
                  onClick={() => handleSaveQuickClearance(false)}
                  disabled={isSavingQuick}
                  className="px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveQuickClearance(true)}
                disabled={isSavingQuick}
                className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isSavingQuick ? "Saving..." : quickClearanceProduct.isClearance ? "Update Clearance" : "Enable Clearance"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Delete Confirmation Dialog */}
      {deleteConfirmProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-card rounded-2xl border border-border-warm max-w-sm w-full p-5 shadow-xl space-y-3">
            <h4 className="font-bold text-primary text-sm">Delete Product?</h4>
            <p className="text-xs text-muted-olive">
              Are you sure you want to delete <strong>{deleteConfirmProduct.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmProduct(null)}
                className="flex-1 py-1.5 rounded-xl border border-border-warm text-muted-olive text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                className="flex-1 py-1.5 rounded-xl bg-error text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
