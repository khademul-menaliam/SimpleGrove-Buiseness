"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Category, SubCategory } from "@/types/category";
import { useAdmin } from "./admin-context";

interface CategoriesViewProps {
  initialCategories: Category[];
}

export function CategoriesView({ initialCategories }: CategoriesViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [categoriesList, setCategoriesList] = useState<Category[]>(initialCategories);
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "upcoming">("all");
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
    status: "active" as "active" | "upcoming",
    featured: true,
    showInFooter: true,
  });

  // Subcategory Drawer/Modal State
  const [activeManagingCategory, setActiveManagingCategory] = useState<Category | null>(null);
  const [newSubCategoryForm, setNewSubCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    status: "active" as "active" | "upcoming",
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
      status: cat.status,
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

  // Save Category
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

  // Subcategory Actions
  const handleAddSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeManagingCategory) return;

    const subSlug =
      newSubCategoryForm.slug.trim() ||
      newSubCategoryForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    const newSub: SubCategory = {
      id: `sub-${Date.now()}`,
      name: newSubCategoryForm.name,
      slug: subSlug,
      description: newSubCategoryForm.description,
      itemCount: 0,
      status: newSubCategoryForm.status,
    };

    const updatedSubcategories = [...(activeManagingCategory.subcategories || []), newSub];
    const updatedCategory = {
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
        setNewSubCategoryForm({
          name: "",
          slug: "",
          description: "",
          status: "active",
        });
        window.dispatchEvent(new Event("categories-updated"));
        showNotification("success", `Subcategory "${newSub.name}" added to ${activeManagingCategory.name}!`);
      }
    } catch {
      showNotification("error", "Failed to save subcategory.");
    }
  };

  const handleDeleteSubCategory = async (subId: string, subName: string) => {
    if (!activeManagingCategory) return;
    if (!confirm(`Remove subcategory "${subName}"?`)) return;

    const updatedSubcategories = (activeManagingCategory.subcategories || []).filter(
      (s) => s.id !== subId && s.slug !== subId
    );

    const updatedCategory = {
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
        showNotification("success", `Subcategory "${subName}" removed.`);
      }
    } catch {
      showNotification("error", "Failed to delete subcategory.");
    }
  };

  // Toggle category status directly
  const handleToggleStatus = async (cat: Category) => {
    const nextStatus = cat.status === "active" ? "upcoming" : "active";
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
        window.dispatchEvent(new Event("categories-updated"));
        showNotification("success", `Category marked as ${nextStatus === "active" ? "Live" : "Upcoming"}`);
      }
    } catch {
      showNotification("error", "Failed to toggle status");
    }
  };

  // Filter Categories
  const filteredCategories = categoriesList.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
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
  const activeCount = categoriesList.filter((c) => c.status === "active").length;

  return (
    <div className="space-y-5">
      {/* Top Header & Summary */}
      <div className="bg-surface-card p-4 sm:p-5 rounded-2xl border border-border-warm shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">category</span>
            <span>Category Manager</span>
          </h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Organize main product categories and child subcategories in a simple table view.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddCategory}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Add Category</span>
        </button>
      </div>

      {/* Quick Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-card p-3.5 rounded-xl border border-border-warm shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">folder</span>
          </div>
          <div>
            <span className="text-[11px] text-muted-olive font-semibold block">Total Categories</span>
            <span className="text-base font-bold text-primary">{categoriesList.length}</span>
          </div>
        </div>

        <div className="bg-surface-card p-3.5 rounded-xl border border-border-warm shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-bamboo-tan/15 text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">account_tree</span>
          </div>
          <div>
            <span className="text-[11px] text-muted-olive font-semibold block">Subcategories</span>
            <span className="text-base font-bold text-primary">{totalSubcategories}</span>
          </div>
        </div>

        <div className="bg-surface-card p-3.5 rounded-xl border border-border-warm shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
          </div>
          <div>
            <span className="text-[11px] text-muted-olive font-semibold block">Active on Store</span>
            <span className="text-base font-bold text-emerald-700">{activeCount} Live</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-card p-3 rounded-xl border border-border-warm shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(["all", "active", "upcoming"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer whitespace-nowrap ${
                filterStatus === st
                  ? "bg-primary text-white shadow-2xs font-bold"
                  : "bg-surface-subtle text-muted-olive hover:text-primary hover:bg-surface-subtle/80"
              }`}
            >
              {st === "all" ? `All (${categoriesList.length})` : st === "active" ? `Live (${activeCount})` : `Upcoming (${categoriesList.length - activeCount})`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-muted-olive pointer-events-none">
            search
          </span>
          <input
            type="text"
            placeholder="Search by category or subcategory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-surface-subtle rounded-lg border border-border-warm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Modern Table List View */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-surface-subtle/80 border-b border-border-warm text-muted-olive font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Subcategories</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Display Badges</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((cat) => {
                  const subCount = cat.subcategories?.length || 0;
                  return (
                    <tr key={cat.id} className="hover:bg-surface-subtle/40 transition-colors group">
                      {/* 1. Category Column (Thumbnail + Name + Slug) */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-border-warm bg-surface-subtle shrink-0">
                            {cat.imageUrl ? (
                              <Image
                                src={cat.imageUrl}
                                alt={cat.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-olive">
                                <span className="material-symbols-outlined text-[20px]">category</span>
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-primary text-xs block truncate">{cat.name}</span>
                            <span className="font-mono text-[10px] text-muted-olive">/{cat.slug}</span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Subcategories Column (Pills + Quick Add) */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1 max-w-md">
                          {subCount > 0 ? (
                            <>
                              {cat.subcategories?.slice(0, 3).map((sub) => (
                                <span
                                  key={sub.id}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                    sub.status === "upcoming"
                                      ? "bg-amber-50 text-amber-800 border-amber-200"
                                      : "bg-surface-subtle text-primary border-border-warm"
                                  }`}
                                >
                                  {sub.name}
                                </span>
                              ))}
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
                            onClick={() => setActiveManagingCategory(cat)}
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-primary hover:text-primary-container px-1.5 py-0.5 rounded hover:bg-surface-subtle cursor-pointer ml-1"
                            title="Manage subcategories"
                          >
                            <span className="material-symbols-outlined text-[13px]">add</span>
                            <span>Add</span>
                          </button>
                        </div>
                      </td>

                      {/* 3. Status Column */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(cat)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-transform active:scale-95 ${
                            cat.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                          title="Click to toggle status"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${cat.status === "active" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          <span>{cat.status === "active" ? "Live" : "Upcoming"}</span>
                        </button>
                      </td>

                      {/* 4. Display Badges Column */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex flex-wrap items-center justify-center gap-1">
                          {cat.featured && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
                              ★ Featured
                            </span>
                          )}
                          {cat.showInFooter !== false && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-subtle text-muted-olive border border-border-warm">
                              Footer
                            </span>
                          )}
                          {!cat.featured && cat.showInFooter === false && (
                            <span className="text-[10px] text-muted-olive">—</span>
                          )}
                        </div>
                      </td>

                      {/* 5. Actions Column */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Subcategories Button */}
                          <button
                            type="button"
                            onClick={() => setActiveManagingCategory(cat)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-border-warm mb-4">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  {editingCategory ? "edit" : "add_circle"}
                </span>
                <span>{editingCategory ? "Edit Category" : "Add New Category"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-muted-olive hover:text-primary p-1 rounded-full hover:bg-surface-subtle cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Baby Care & Feeding"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1">URL Slug</label>
                  <input
                    type="text"
                    placeholder="e.g. baby-care"
                    value={categoryForm.slug}
                    onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-primary mb-1">Status</label>
                  <select
                    value={categoryForm.status}
                    onChange={(e) =>
                      setCategoryForm({
                        ...categoryForm,
                        status: e.target.value as "active" | "upcoming",
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option value="active">🟢 Active (Live on Store)</option>
                    <option value="upcoming">⏳ Upcoming (Coming Soon)</option>
                  </select>
                </div>
              </div>

              {/* Image Banner Section with Upload & URL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-primary">Category Banner Image</label>
                {categoryForm.imageUrl && (
                  <div className="relative w-full h-24 rounded-xl overflow-hidden border border-border-warm bg-surface-subtle mb-1.5 flex items-center justify-center">
                    <img
                      src={categoryForm.imageUrl}
                      alt="Category banner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <label className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container cursor-pointer flex items-center gap-1.5 shrink-0">
                    {isUploadingImage ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">upload</span>
                        <span>Upload File</span>
                      </>
                    )}
                    <input type="file" accept="image/*" className="hidden" onChange={handleCategoryImageUpload} />
                  </label>
                  <input
                    type="url"
                    placeholder="Or enter image URL..."
                    value={categoryForm.imageUrl}
                    onChange={(e) => setCategoryForm({ ...categoryForm, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief description of products in this category..."
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2 pt-1 border-t border-border-warm/60">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-primary">
                  <input
                    type="checkbox"
                    checked={categoryForm.featured}
                    onChange={(e) => setCategoryForm({ ...categoryForm, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-primary"
                  />
                  <span>Feature on Homepage Navigation</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-primary">
                  <input
                    type="checkbox"
                    checked={categoryForm.showInFooter}
                    onChange={(e) => setCategoryForm({ ...categoryForm, showInFooter: e.target.checked })}
                    className="w-4 h-4 rounded text-primary"
                  />
                  <span>Show in Store Footer Category Links</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-warm">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-muted-olive hover:text-primary rounded-xl border border-border-warm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-primary hover:bg-primary-container rounded-xl shadow-xs cursor-pointer transition-colors"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Subcategories Management */}
      {activeManagingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-border-warm mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-olive">
                  Category Architecture
                </span>
                <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    account_tree
                  </span>
                  <span>{activeManagingCategory.name} — Subcategories</span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveManagingCategory(null)}
                className="text-muted-olive hover:text-primary p-1 rounded-full hover:bg-surface-subtle cursor-pointer"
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
              </div>

              {activeManagingCategory.subcategories &&
              activeManagingCategory.subcategories.length > 0 ? (
                <div className="divide-y divide-border-warm border border-border-warm rounded-xl overflow-hidden bg-surface-subtle max-h-48 overflow-y-auto">
                  {activeManagingCategory.subcategories.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-2.5 flex items-center justify-between gap-2 hover:bg-surface-card transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-primary truncate">{sub.name}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                              sub.status === "upcoming"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {sub.status || "active"}
                          </span>
                        </div>
                        <span className="text-[10px] text-muted-olive font-mono">
                          /{sub.slug}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteSubCategory(sub.id, sub.name)}
                        className="p-1 text-muted-olive hover:text-error rounded-lg hover:bg-error-container/30 transition-colors cursor-pointer"
                        title="Delete Subcategory"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 text-center text-xs text-muted-olive bg-surface-subtle rounded-xl border border-dashed border-border-warm">
                  No subcategories created yet. Add one below!
                </div>
              )}
            </div>

            {/* Form: Add Child Subcategory */}
            <div className="bg-surface-subtle p-3.5 rounded-xl border border-border-warm">
              <h4 className="text-xs font-bold text-primary mb-2.5 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-primary">add_circle</span>
                <span>Add Subcategory to {activeManagingCategory.name}</span>
              </h4>

              <form onSubmit={handleAddSubCategory} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">
                      Subcategory Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bottles & Teats"
                      value={newSubCategoryForm.name}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, name: e.target.value })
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
                      value={newSubCategoryForm.slug}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, slug: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">Status</label>
                    <select
                      value={newSubCategoryForm.status}
                      onChange={(e) =>
                        setNewSubCategoryForm({
                          ...newSubCategoryForm,
                          status: e.target.value as "active" | "upcoming",
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    >
                      <option value="active">Active</option>
                      <option value="upcoming">Upcoming</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-primary mb-0.5">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Brief description..."
                      value={newSubCategoryForm.description}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, description: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-bold text-xs shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    <span>Add Subcategory</span>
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
