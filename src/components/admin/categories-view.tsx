"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Category, SubCategory } from "@/types/category";
import { useAdmin } from "./admin-context";

interface CategoriesViewProps {
  initialCategories: Category[];
}

export function CategoriesView({ initialCategories }: CategoriesViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [categoriesList, setCategoriesList] = useState<Category[]>(initialCategories);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/categories", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.categories)) {
          setCategoriesList(data.categories);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "upcoming" | "inactive">("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    icon: "category",
    status: "active" as "active" | "upcoming" | "inactive",
    featured: true,
    showInFooter: true,
  });

  // Subcategory Drawer/Modal State
  const [activeManagingCategory, setActiveManagingCategory] = useState<Category | null>(null);
  const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | null>(null);
  const [subCategoryForm, setSubCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    status: "active" as "active" | "upcoming" | "inactive",
  });

  // Open Create Category Modal
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      description: "",
      imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
      icon: "category",
      status: "active",
      featured: true,
      showInFooter: true,
    });
    setIsCategoryModalOpen(true);
  };

  // Open Edit Category Modal
  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.imageUrl,
      icon: cat.icon || "category",
      status: cat.status || "active",
      featured: !!cat.featured,
      showInFooter: cat.showInFooter !== false,
    });
    setIsCategoryModalOpen(true);
  };

  // Image Upload for Category
  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const res = await uploadImage(file, "simplegrove/categories");
      if (res.success && res.url) {
        setCategoryForm((prev) => ({ ...prev, imageUrl: res.url || "" }));
        showNotification("success", "Category image uploaded!");
      } else {
        showNotification("error", "Image upload failed");
      }
    } catch {
      showNotification("error", "Failed to upload image");
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  // Save Category (Create or Edit)
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const generatedSlug =
        categoryForm.slug.trim() ||
        categoryForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

      if (editingCategory) {
        const updatedCat: Category = {
          ...editingCategory,
          ...categoryForm,
          slug: generatedSlug,
        };

        const res = await fetch("/api/admin/categories", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedCat),
        });
        const data = await res.json();

        if (data.success) {
          setCategoriesList((prev) =>
            prev.map((c) => (c.id === editingCategory.id ? updatedCat : c))
          );
          if (activeManagingCategory?.id === editingCategory.id) {
            setActiveManagingCategory(updatedCat);
          }
          setIsCategoryModalOpen(false);
          window.dispatchEvent(new Event("categories-updated"));
          showNotification("success", `Category "${updatedCat.name}" updated successfully!`);
        } else {
          showNotification("error", data.message || "Failed to update category.");
        }
      } else {
        const newCat: Category = {
          id: `cat-${Date.now()}`,
          ...categoryForm,
          slug: generatedSlug,
          itemCount: 0,
          subcategories: [],
        };

        const res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newCat),
        });
        const data = await res.json();

        if (data.success) {
          setCategoriesList((prev) => [...prev, data.category || newCat]);
          setIsCategoryModalOpen(false);
          window.dispatchEvent(new Event("categories-updated"));
          showNotification("success", `New category "${newCat.name}" created!`);
        } else {
          showNotification("error", data.message || "Failed to create category.");
        }
      }
    } catch {
      showNotification("error", "Failed to connect to category API.");
    }
  };

  // Delete Category
  const handleDeleteCategory = async (cat: Category) => {
    if (!confirm(`Are you sure you want to delete category "${cat.name}" and its subcategories?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/categories?id=${cat.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setCategoriesList((prev) => prev.filter((c) => c.id !== cat.id));
        if (activeManagingCategory?.id === cat.id) {
          setActiveManagingCategory(null);
        }
        window.dispatchEvent(new Event("categories-updated"));
        showNotification("success", `Category "${cat.name}" removed.`);
      }
    } catch {
      showNotification("error", "Failed to delete category.");
    }
  };

  // Cycle Category Status (active -> upcoming -> inactive -> active)
  const handleCycleStatus = async (cat: Category) => {
    const nextStatus: "active" | "upcoming" | "inactive" =
      cat.status === "active" ? "upcoming" : cat.status === "upcoming" ? "inactive" : "active";
    const updatedCat: Category = { ...cat, status: nextStatus };

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCat),
      });
      const data = await res.json();

      if (data.success) {
        setCategoriesList((prev) =>
          prev.map((c) => (c.id === cat.id ? updatedCat : c))
        );
        if (activeManagingCategory?.id === cat.id) {
          setActiveManagingCategory(updatedCat);
        }
        window.dispatchEvent(new Event("categories-updated"));
        const label = nextStatus === "active" ? "Live" : nextStatus === "upcoming" ? "Upcoming" : "Inactive / Draft";
        showNotification("success", `Category status changed to ${label}`);
      }
    } catch {
      showNotification("error", "Failed to update category status");
    }
  };

  // Quick-toggle whether a category is featured on the Homepage Categories section
  const handleToggleFeatured = async (cat: Category) => {
    const nextFeatured = !cat.featured;
    const updatedCat: Category = { ...cat, featured: nextFeatured };

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCat),
      });
      const data = await res.json();

      if (data.success) {
        setCategoriesList((prev) =>
          prev.map((c) => (c.id === cat.id ? updatedCat : c))
        );
        if (activeManagingCategory?.id === cat.id) {
          setActiveManagingCategory(updatedCat);
        }
        window.dispatchEvent(new Event("categories-updated"));
        showNotification(
          "success",
          nextFeatured
            ? `"${cat.name}" will appear in Homepage Categories`
            : `"${cat.name}" removed from Homepage Categories`
        );
      }
    } catch {
      showNotification("error", "Failed to update homepage visibility");
    }
  };

  // Subcategory Actions: Open Add or Edit
  const handleStartEditSubCategory = (sub: SubCategory) => {
    setEditingSubCategory(sub);
    setSubCategoryForm({
      name: sub.name,
      slug: sub.slug,
      description: sub.description || "",
      status: sub.status || "active",
    });
  };

  const handleCancelEditSubCategory = () => {
    setEditingSubCategory(null);
    setSubCategoryForm({
      name: "",
      slug: "",
      description: "",
      status: "active",
    });
  };

  // Save Subcategory (Add or Edit)
  const handleSaveSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeManagingCategory) return;

    const subSlug =
      subCategoryForm.slug.trim() ||
      subCategoryForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    let updatedSubcategories: SubCategory[];

    if (editingSubCategory) {
      const updatedSub: SubCategory = {
        ...editingSubCategory,
        name: subCategoryForm.name,
        slug: subSlug,
        description: subCategoryForm.description,
        status: subCategoryForm.status,
      };
      updatedSubcategories = (activeManagingCategory.subcategories || []).map((s) =>
        s.id === editingSubCategory.id ? updatedSub : s
      );
    } else {
      const newSub: SubCategory = {
        id: `sub-${Date.now()}`,
        name: subCategoryForm.name,
        slug: subSlug,
        description: subCategoryForm.description,
        itemCount: 0,
        status: subCategoryForm.status,
      };
      updatedSubcategories = [...(activeManagingCategory.subcategories || []), newSub];
    }

    const updatedCategory: Category = {
      ...activeManagingCategory,
      subcategories: updatedSubcategories,
    };

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCategory),
      });
      const data = await res.json();

      if (data.success) {
        setCategoriesList((prev) =>
          prev.map((c) => (c.id === activeManagingCategory.id ? updatedCategory : c))
        );
        setActiveManagingCategory(updatedCategory);
        handleCancelEditSubCategory();
        window.dispatchEvent(new Event("categories-updated"));
        showNotification(
          "success",
          editingSubCategory
            ? `Subcategory "${subCategoryForm.name}" updated!`
            : `Subcategory "${subCategoryForm.name}" added to ${activeManagingCategory.name}!`
        );
      }
    } catch {
      showNotification("error", "Failed to save subcategory.");
    }
  };

  // Cycle Subcategory Status
  const handleCycleSubCategoryStatus = async (sub: SubCategory) => {
    if (!activeManagingCategory) return;
    const nextStatus: "active" | "upcoming" | "inactive" =
      sub.status === "active" ? "upcoming" : sub.status === "upcoming" ? "inactive" : "active";

    const updatedSubcategories = (activeManagingCategory.subcategories || []).map((s) =>
      s.id === sub.id ? { ...s, status: nextStatus } : s
    );

    const updatedCategory: Category = {
      ...activeManagingCategory,
      subcategories: updatedSubcategories,
    };

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCategory),
      });
      const data = await res.json();

      if (data.success) {
        setCategoriesList((prev) =>
          prev.map((c) => (c.id === activeManagingCategory.id ? updatedCategory : c))
        );
        setActiveManagingCategory(updatedCategory);
        window.dispatchEvent(new Event("categories-updated"));
        const label = nextStatus === "active" ? "Live" : nextStatus === "upcoming" ? "Upcoming" : "Inactive";
        showNotification("success", `Subcategory marked as ${label}`);
      }
    } catch {
      showNotification("error", "Failed to update subcategory status");
    }
  };

  const handleDeleteSubCategory = async (subId: string, subName: string) => {
    if (!activeManagingCategory) return;
    if (!confirm(`Remove subcategory "${subName}"?`)) return;

    const updatedSubcategories = (activeManagingCategory.subcategories || []).filter(
      (s) => s.id !== subId && s.slug !== subId
    );

    const updatedCategory: Category = {
      ...activeManagingCategory,
      subcategories: updatedSubcategories,
    };

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCategory),
      });
      const data = await res.json();

      if (data.success) {
        setCategoriesList((prev) =>
          prev.map((c) => (c.id === activeManagingCategory.id ? updatedCategory : c))
        );
        setActiveManagingCategory(updatedCategory);
        if (editingSubCategory?.id === subId) {
          handleCancelEditSubCategory();
        }
        window.dispatchEvent(new Event("categories-updated"));
        showNotification("success", `Subcategory "${subName}" removed.`);
      }
    } catch {
      showNotification("error", "Failed to delete subcategory.");
    }
  };

  // Filter Categories
  const filteredCategories = categoriesList.filter((c) => {
    if (filterStatus !== "all" && (c.status || "active") !== filterStatus) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q);
      const matchSlug = c.slug.toLowerCase().includes(q);
      const matchSub = (c.subcategories || []).some((s) => s.name.toLowerCase().includes(q));
      return matchName || matchSlug || matchSub;
    }
    return true;
  });

  const totalSubcategories = categoriesList.reduce(
    (acc, c) => acc + (c.subcategories?.length || 0),
    0
  );
  const activeCount = categoriesList.filter((c) => (c.status || "active") === "active").length;
  const upcomingCount = categoriesList.filter((c) => c.status === "upcoming").length;
  const inactiveCount = categoriesList.filter((c) => c.status === "inactive").length;


  return (
    <div className="space-y-5">
      {/* Top Header & Summary */}
      <div className="bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span>Category Manager</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Create and organize store categories and subcategories so shoppers can browse products easily.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddCategory}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Add Category</span>
        </button>
      </div>

      {/* Quick Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">folder</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-semibold block">Total Categories</span>
            <span className="text-base font-bold text-gray-900">{categoriesList.length}</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-semibold block">Live on Store</span>
            <span className="text-base font-bold text-emerald-700">{activeCount} Active</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">schedule</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-semibold block">Upcoming Soon</span>
            <span className="text-base font-bold text-amber-700">{upcomingCount} Soon</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">pause_circle</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-500 font-semibold block">Draft / Inactive</span>
            <span className="text-base font-bold text-gray-700">{inactiveCount} Inactive</span>
          </div>
        </div>
      </div>

      {/* Homepage Categories Counter Hint */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-blue-900 font-semibold">
          Homepage Carousel:{" "}
          <strong>
            {categoriesList.filter((c) => (c.status || "active") === "active" && c.featured).length}
          </strong>{" "}
          featured categories prioritized first
        </span>
        <span className="text-[11px] text-blue-700/80">
          Click <strong>★ Homepage / ☆ Hidden</strong> in any row to prioritize categories on the homepage.
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(["all", "active", "upcoming", "inactive"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filterStatus === st
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "bg-gray-50 text-gray-600 border border-gray-200 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {st === "all"
                ? `All (${categoriesList.length})`
                : st === "active"
                ? `Live (${activeCount})`
                : st === "upcoming"
                ? `Upcoming (${upcomingCount})`
                : `Inactive (${inactiveCount})`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-gray-400 pointer-events-none">
            search
          </span>
          <input
            type="text"
            placeholder="Search by category or subcategory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 rounded-lg border border-gray-200 focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Modern Table List View */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Subcategories</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Display Badges</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((cat) => {
                  const subCount = cat.subcategories?.length || 0;
                  const catStatus = cat.status || "active";
                  return (
                    <tr key={cat.id} className="hover:bg-gray-50/70 transition-colors group">
                      {/* 1. Category Column (Thumbnail + Name + Slug) */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
                            {cat.imageUrl ? (
                              <Image
                                src={cat.imageUrl}
                                alt={cat.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <span className="material-symbols-outlined text-[20px]">category</span>
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-gray-900 text-xs block truncate">{cat.name}</span>
                            <span className="font-mono text-[10px] text-gray-500">/{cat.slug}</span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Subcategories Column (Pills + Quick Add) */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1 max-w-md">
                          {subCount > 0 ? (
                            <>
                              {cat.subcategories?.slice(0, 3).map((sub) => {
                                const subStatus = sub.status || "active";
                                return (
                                  <span
                                    key={sub.id}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                      subStatus === "upcoming"
                                        ? "bg-amber-50 text-amber-800 border-amber-200"
                                        : subStatus === "inactive"
                                        ? "bg-zinc-100 text-zinc-600 border-zinc-200 line-through opacity-75"
                                        : "bg-surface-subtle text-primary border-border-warm"
                                    }`}
                                    title={`Status: ${subStatus}`}
                                  >
                                    {sub.name}
                                  </span>
                                );
                              })}
                              {subCount > 3 && (
                                <button
                                  type="button"
                                  onClick={() => setActiveManagingCategory(cat)}
                                  className="px-1.5 py-0.5 rounded-md bg-surface-subtle text-muted-olive hover:text-primary text-[10px] font-bold border border-border-warm cursor-pointer"
                                >
                                  +{subCount - 3} more
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-[11px] text-muted-olive/70 italic">None</span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setActiveManagingCategory(cat);
                              handleCancelEditSubCategory();
                            }}
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-primary hover:text-primary-container px-1.5 py-0.5 rounded hover:bg-surface-subtle cursor-pointer ml-1"
                            title="Manage subcategories"
                          >
                            <span className="material-symbols-outlined text-[13px]">add</span>
                            <span>Add</span>
                          </button>
                        </div>
                      </td>

                      {/* 3. Status Column with 3-State Direct Cycle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(cat)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all active:scale-95 border ${
                            catStatus === "active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              : catStatus === "upcoming"
                              ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                              : "bg-zinc-100 text-zinc-600 border-zinc-300 hover:bg-zinc-200"
                          }`}
                          title="Click to cycle status: Live -> Upcoming -> Inactive"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              catStatus === "active"
                                ? "bg-emerald-500"
                                : catStatus === "upcoming"
                                ? "bg-amber-500"
                                : "bg-zinc-400"
                            }`}
                          />
                          <span>
                            {catStatus === "active"
                              ? "Live"
                              : catStatus === "upcoming"
                              ? "Upcoming"
                              : "Inactive / Draft"}
                          </span>
                        </button>
                      </td>

                      {/* 4. Display Badges Column */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex flex-wrap items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(cat)}
                            title={
                              cat.featured
                                ? "Shown on Homepage Categories — click to hide"
                                : "Hidden from Homepage Categories — click to feature"
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                              cat.featured
                                ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                                : "bg-white text-muted-olive border-border-warm hover:border-primary/40 hover:text-primary"
                            }`}
                          >
                            {cat.featured ? "★ Homepage" : "☆ Hidden"}
                          </button>
                          {cat.showInFooter !== false && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-subtle text-muted-olive border border-border-warm">
                              Footer
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 5. Actions Column */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Subcategories Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveManagingCategory(cat);
                              handleCancelEditSubCategory();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-surface-subtle hover:bg-surface-subtle/80 text-primary border border-border-warm font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                            title="Manage Child Subcategories"
                          >
                            <span className="material-symbols-outlined text-[14px]">account_tree</span>
                            <span className="hidden md:inline">Subcategories</span>
                            <span className="font-bold text-[10px] bg-primary/10 text-primary px-1 rounded-full">{subCount}</span>
                          </button>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditCategory(cat)}
                            className="p-1.5 rounded-lg text-muted-olive hover:text-primary hover:bg-surface-subtle transition-colors cursor-pointer border border-transparent hover:border-border-warm"
                            title="Edit Category"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 rounded-lg text-muted-olive hover:text-error hover:bg-error-container/30 transition-colors cursor-pointer border border-transparent hover:border-error/20"
                            title="Delete Category"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-muted-olive">
                    No categories found matching your filter or search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create / Edit Category */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h3>
                <p className="text-[11px] text-gray-500">
                  URL slug is generated automatically from the category name.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="overflow-y-auto">
              <div className="p-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Category Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Baby Care & Feeding"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
                    <select
                      value={categoryForm.status}
                      onChange={(e) =>
                        setCategoryForm({
                          ...categoryForm,
                          status: e.target.value as "active" | "upcoming" | "inactive",
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none cursor-pointer font-medium"
                    >
                      <option value="active">Active (Live)</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="inactive">Draft (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Custom URL <span className="font-normal text-gray-400">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Auto from name"
                      value={categoryForm.slug}
                      onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Short Description
                    </label>
                    <input
                      type="text"
                      placeholder="Brief summary of this category..."
                      value={categoryForm.description}
                      onChange={(e) =>
                        setCategoryForm({ ...categoryForm, description: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Compact Image Row */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-700">Category Image</label>
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
                      {categoryForm.imageUrl ? (
                        <img
                          src={categoryForm.imageUrl}
                          alt="Category preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="material-symbols-outlined text-[22px] text-gray-300">image</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="flex gap-2">
                        <label className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                          {isUploadingImage ? (
                            <>
                              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-[15px]">upload</span>
                              <span>Upload</span>
                            </>
                          )}
                          <input type="file" accept="image/*" className="hidden" onChange={handleCategoryImageUpload} />
                        </label>
                        <input
                          type="url"
                          placeholder="Or paste image URL..."
                          value={categoryForm.imageUrl}
                          onChange={(e) => setCategoryForm({ ...categoryForm, imageUrl: e.target.value })}
                          className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <label
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      categoryForm.featured
                        ? "bg-blue-50 border-blue-200 text-blue-700"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={categoryForm.featured}
                      onChange={(e) => setCategoryForm({ ...categoryForm, featured: e.target.checked })}
                      className="w-3.5 h-3.5 rounded text-blue-600"
                    />
                    <span>Show on Homepage</span>
                  </label>

                  <label
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      categoryForm.showInFooter
                        ? "bg-blue-50 border-blue-200 text-blue-700"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={categoryForm.showInFooter}
                      onChange={(e) => setCategoryForm({ ...categoryForm, showInFooter: e.target.checked })}
                      className="w-3.5 h-3.5 rounded text-blue-600"
                    />
                    <span>Show in Footer</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 px-5 py-3 bg-gray-50 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer transition-colors"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Subcategories Management with Full Edit Support */}
      {activeManagingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Category Structure
                </span>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-[20px]">
                    account_tree
                  </span>
                  <span>{activeManagingCategory.name} — Subcategories</span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveManagingCategory(null);
                  handleCancelEditSubCategory();
                }}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Existing Subcategories List */}
            <div className="space-y-2.5 mb-5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider">
                  Child Subcategories ({activeManagingCategory.subcategories?.length || 0})
                </h4>
                {editingSubCategory && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                    Editing: {editingSubCategory.name}
                  </span>
                )}
              </div>

              {activeManagingCategory.subcategories &&
              activeManagingCategory.subcategories.length > 0 ? (
                <div className="divide-y divide-border-warm border border-border-warm rounded-xl overflow-hidden bg-surface-subtle max-h-56 overflow-y-auto">
                  {activeManagingCategory.subcategories.map((sub) => {
                    const subStatus = sub.status || "active";
                    const isBeingEdited = editingSubCategory?.id === sub.id;

                    return (
                      <div
                        key={sub.id}
                        className={`p-2.5 flex items-center justify-between gap-2 transition-colors text-xs ${
                          isBeingEdited
                            ? "bg-primary/10 border-l-4 border-l-primary"
                            : "hover:bg-surface-card"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-primary truncate">{sub.name}</span>
                            
                            {/* Clickable Status Badge to quick toggle */}
                            <button
                              type="button"
                              onClick={() => handleCycleSubCategoryStatus(sub)}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase cursor-pointer border transition-transform active:scale-95 ${
                                subStatus === "active"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200"
                                  : subStatus === "upcoming"
                                  ? "bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200"
                                  : "bg-zinc-200 text-zinc-700 border-zinc-300 hover:bg-zinc-300"
                              }`}
                              title="Click to cycle status: Active -> Upcoming -> Inactive"
                            >
                              {subStatus === "active" ? "🟢 Live" : subStatus === "upcoming" ? "⏳ Soon" : "⏸️ Draft"}
                            </button>
                          </div>
                          <span className="text-[10px] text-muted-olive font-mono block truncate">
                            /{sub.slug} {sub.description ? `• ${sub.description}` : ""}
                          </span>
                        </div>

                        {/* Subcategory Action Buttons (Edit + Delete) */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditSubCategory(sub)}
                            className={`p-1 rounded-lg transition-colors cursor-pointer ${
                              isBeingEdited
                                ? "bg-primary text-white"
                                : "text-muted-olive hover:text-primary hover:bg-surface-subtle"
                            }`}
                            title="Edit Subcategory Details & Status"
                          >
                            <span className="material-symbols-outlined text-[15px]">edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSubCategory(sub.id, sub.name)}
                            className="p-1 text-muted-olive hover:text-error rounded-lg hover:bg-error-container/30 transition-colors cursor-pointer"
                            title="Delete Subcategory"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3 text-center text-xs text-muted-olive bg-surface-subtle rounded-xl border border-dashed border-border-warm">
                  No subcategories created yet. Add one below!
                </div>
              )}
            </div>

            {/* Form: Add or Edit Child Subcategory */}
            <div className="bg-surface-subtle p-3.5 rounded-xl border border-border-warm">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-primary">
                    {editingSubCategory ? "edit" : "add_circle"}
                  </span>
                  <span>
                    {editingSubCategory
                      ? `Edit Subcategory: ${editingSubCategory.name}`
                      : `Add Subcategory to ${activeManagingCategory.name}`}
                  </span>
                </h4>

                {editingSubCategory && (
                  <button
                    type="button"
                    onClick={handleCancelEditSubCategory}
                    className="text-[10px] font-bold text-muted-olive hover:text-primary underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveSubCategory} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">
                      Subcategory Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bottles & Teats"
                      value={subCategoryForm.name}
                      onChange={(e) =>
                        setSubCategoryForm({ ...subCategoryForm, name: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">
                      Slug (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. bottles-teats"
                      value={subCategoryForm.slug}
                      onChange={(e) =>
                        setSubCategoryForm({ ...subCategoryForm, slug: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">Status</label>
                    <select
                      value={subCategoryForm.status}
                      onChange={(e) =>
                        setSubCategoryForm({
                          ...subCategoryForm,
                          status: e.target.value as "active" | "upcoming" | "inactive",
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer font-medium"
                    >
                      <option value="active">🟢 Active (Live)</option>
                      <option value="upcoming">⏳ Upcoming (Soon)</option>
                      <option value="inactive">⏸️ Inactive / Draft</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Brief description..."
                      value={subCategoryForm.description}
                      onChange={(e) =>
                        setSubCategoryForm({ ...subCategoryForm, description: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {editingSubCategory && (
                    <button
                      type="button"
                      onClick={handleCancelEditSubCategory}
                      className="px-3 py-1.5 rounded-lg border border-border-warm text-muted-olive hover:text-primary text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-bold text-xs shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {editingSubCategory ? "save" : "add"}
                    </span>
                    <span>{editingSubCategory ? "Update Subcategory" : "Add Subcategory"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

