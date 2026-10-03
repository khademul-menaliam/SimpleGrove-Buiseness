"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Category, SubCategory } from "@/types/category";
import { useAdmin } from "./admin-context";

interface CategoriesViewProps {
  initialCategories: Category[];
}

export function CategoriesView({ initialCategories }: CategoriesViewProps) {
  const { showNotification } = useAdmin();
  const [categoriesList, setCategoriesList] = useState<Category[]>(initialCategories);
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "upcoming">("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal States
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    nameBn: "",
    slug: "",
    description: "",
    descriptionBn: "",
    imageUrl: "",
    icon: "category",
    status: "active" as "active" | "upcoming",
    featured: true,
  });

  // Subcategory management state for selected category
  const [activeManagingCategory, setActiveManagingCategory] = useState<Category | null>(null);
  const [newSubCategoryForm, setNewSubCategoryForm] = useState({
    name: "",
    nameBn: "",
    slug: "",
    description: "",
    descriptionBn: "",
    status: "active" as "active" | "upcoming",
  });

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      nameBn: "",
      slug: "",
      description: "",
      descriptionBn: "",
      imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
      icon: "category",
      status: "active",
      featured: true,
    });
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      nameBn: cat.nameBn,
      slug: cat.slug,
      description: cat.description || "",
      descriptionBn: cat.descriptionBn,
      imageUrl: cat.imageUrl,
      icon: cat.icon || "category",
      status: cat.status,
      featured: !!cat.featured,
    });
    setIsCategoryModalOpen(true);
  };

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
        // Update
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
          showNotification("success", `Category "${updatedCat.name}" updated successfully!`);
        } else {
          showNotification("error", data.message || "Failed to update category.");
        }
      } else {
        // Create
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
          showNotification("success", `New category "${newCat.name}" created!`);
        } else {
          showNotification("error", data.message || "Failed to create category.");
        }
      }
    } catch {
      showNotification("error", "Failed to connect to category API.");
    }
  };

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
      nameBn: newSubCategoryForm.nameBn || newSubCategoryForm.name,
      slug: subSlug,
      description: newSubCategoryForm.description,
      descriptionBn: newSubCategoryForm.descriptionBn,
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
          nameBn: "",
          slug: "",
          description: "",
          descriptionBn: "",
          status: "active",
        });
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
        showNotification("success", `Subcategory "${subName}" removed.`);
      }
    } catch {
      showNotification("error", "Failed to delete subcategory.");
    }
  };

  const filteredCategories = categoriesList.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q) || c.nameBn.toLowerCase().includes(q);
      const matchSlug = c.slug.toLowerCase().includes(q);
      const matchSub = (c.subcategories || []).some(
        (s) => s.name.toLowerCase().includes(q) || s.nameBn.toLowerCase().includes(q)
      );
      return matchName || matchSlug || matchSub;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Quick Actions */}
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-xl sm:text-2xl font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[26px]">category</span>
            <span>Category & Subcategory Architecture</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-olive mt-1">
            Manage Main Categories (Parents) and Child Subcategories with status control and multi-language support.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddCategory}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Add New Category</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-card p-4 rounded-xl sm:rounded-2xl border border-border-warm shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "active", "upcoming"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === st
                  ? "bg-primary text-on-primary shadow-xs"
                  : "bg-surface-subtle text-muted-olive hover:text-primary"
              }`}
            >
              {st === "all" ? "All Categories" : st === "active" ? "Active (Live)" : "Upcoming / Reserved"}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-muted-olive pointer-events-none">
            search
          </span>
          <input
            type="text"
            placeholder="Search categories or subcategories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-surface-subtle rounded-lg border border-border-warm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden flex flex-col hover:border-bamboo-tan/70 transition-all"
          >
            {/* Category Header Card Banner */}
            <div className="relative h-28 w-full bg-surface-container overflow-hidden">
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mb-1 ${
                      category.status === "active"
                        ? "bg-success-leaf text-white"
                        : "bg-bamboo-tan text-white"
                    }`}
                  >
                    {category.status === "active" ? "● Active Now" : "⏳ Upcoming"}
                  </span>
                  <h3 className="text-white font-headline-sm text-base font-bold leading-tight drop-shadow-sm">
                    {category.name}
                  </h3>
                  <p className="text-white/80 text-[11px] font-medium drop-shadow-2xs">
                    {category.nameBn}
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2 py-1 rounded-lg text-white text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]">inventory_2</span>
                  <span>{category.itemCount || 0}</span>
                </div>
              </div>
            </div>

            {/* Category Info & Subcategories List */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-muted-olive font-mono bg-surface-subtle px-2.5 py-1 rounded-md border border-border-warm/60 mb-3">
                  <span>URL: /{category.slug}</span>
                  <span>{category.subcategories?.length || 0} Subcategories</span>
                </div>

                <p className="text-xs text-on-surface-variant line-clamp-2 mb-3">
                  {category.description || category.descriptionBn}
                </p>

                {/* Subcategories preview chips */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-muted-olive uppercase tracking-wider block">
                    Subcategories (Children):
                  </span>
                  {category.subcategories && category.subcategories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {category.subcategories.map((sub) => (
                        <span
                          key={sub.id}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium inline-flex items-center gap-1 ${
                            sub.status === "upcoming"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-surface-subtle text-primary border-border-warm"
                          }`}
                        >
                          <span>{sub.name}</span>
                          {sub.status === "upcoming" && (
                            <span className="text-[9px] font-bold opacity-70">(Soon)</span>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-olive italic">No subcategories defined yet.</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border-warm/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveManagingCategory(category)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary text-xs font-semibold border border-border-warm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">account_tree</span>
                  <span>Manage Subcategories</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEditCategory(category)}
                  className="p-1.5 rounded-lg text-muted-olive hover:text-primary hover:bg-surface-subtle transition-colors cursor-pointer"
                  title="Edit Category Details"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteCategory(category)}
                  className="p-1.5 rounded-lg text-muted-olive hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Delete Category"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create or Edit Main Category */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-border-warm mb-4">
              <h3 className="font-headline-sm text-lg font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  {editingCategory ? "edit" : "add_circle"}
                </span>
                <span>{editingCategory ? "Edit Main Category" : "Add New Main Category"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-muted-olive hover:text-primary p-1 rounded-full hover:bg-surface-subtle transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1">
                    Category Name (English) *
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

                <div>
                  <label className="block text-xs font-bold text-primary mb-1">
                    Category Name (বাংলা) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. বেবি কেয়ার ও ফিডিং"
                    value={categoryForm.nameBn}
                    onChange={(e) => setCategoryForm({ ...categoryForm, nameBn: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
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
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="active">Active Now (Live on Store)</option>
                    <option value="upcoming">Upcoming (Coming Soon / Reserved)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">Banner Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={categoryForm.imageUrl}
                  onChange={(e) => setCategoryForm({ ...categoryForm, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Description (English)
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

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Description (বাংলা)
                </label>
                <textarea
                  rows={2}
                  placeholder="সংক্ষিপ্ত বিবরণ..."
                  value={categoryForm.descriptionBn}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, descriptionBn: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-border-warm bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featCat"
                  checked={categoryForm.featured}
                  onChange={(e) => setCategoryForm({ ...categoryForm, featured: e.target.checked })}
                  className="w-4 h-4 rounded text-primary focus:ring-primary"
                />
                <label htmlFor="featCat" className="text-xs font-semibold text-primary cursor-pointer">
                  Feature this category on Homepage & Navigation
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-warm">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-muted-olive hover:text-primary rounded-xl border border-border-warm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-on-primary bg-primary hover:bg-success-leaf rounded-xl shadow transition-colors"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Subcategories Management Drawer / Modal */}
      {activeManagingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-border-warm mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-olive">
                  Parent Category
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    account_tree
                  </span>
                  <span>{activeManagingCategory.name} — Subcategories</span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveManagingCategory(null)}
                className="text-muted-olive hover:text-primary p-1 rounded-full hover:bg-surface-subtle transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Existing Subcategories Table */}
            <div className="space-y-3 mb-6">
              <h4 className="text-xs font-bold text-primary uppercase tracking-wider">
                Current Subcategories ({activeManagingCategory.subcategories?.length || 0})
              </h4>

              {activeManagingCategory.subcategories &&
              activeManagingCategory.subcategories.length > 0 ? (
                <div className="divide-y divide-border-warm/60 border border-border-warm/60 rounded-xl overflow-hidden bg-surface-subtle">
                  {activeManagingCategory.subcategories.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 flex items-center justify-between gap-3 hover:bg-surface-container transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-primary">{sub.name}</span>
                          <span className="text-xs text-muted-olive font-medium">({sub.nameBn})</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              sub.status === "upcoming"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-success-leaf/10 text-success-leaf"
                            }`}
                          >
                            {sub.status || "active"}
                          </span>
                        </div>
                        <span className="text-[11px] text-muted-olive font-mono">
                          slug: {sub.slug}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteSubCategory(sub.id, sub.name)}
                        className="p-1 text-muted-olive hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete Subcategory"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-muted-olive bg-surface-subtle rounded-xl border border-dashed border-border-warm">
                  No child subcategories yet. Add the first one below!
                </div>
              )}
            </div>

            {/* Form: Add Child Subcategory */}
            <div className="bg-surface-subtle p-4 rounded-xl border border-border-warm">
              <h4 className="text-xs font-bold text-primary mb-3 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">add_circle</span>
                <span>Add Child Subcategory under {activeManagingCategory.name}</span>
              </h4>

              <form onSubmit={handleAddSubCategory} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-primary mb-1">
                      Subcategory Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bottles & Teats"
                      value={newSubCategoryForm.name}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, name: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-primary mb-1">
                      Subcategory Name (বাংলা) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ফিডিং বোতল ও টিট"
                      value={newSubCategoryForm.nameBn}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, nameBn: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-primary mb-1">
                      Slug (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. bottles-teats"
                      value={newSubCategoryForm.slug}
                      onChange={(e) =>
                        setNewSubCategoryForm({ ...newSubCategoryForm, slug: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-primary mb-1">Status</label>
                    <select
                      value={newSubCategoryForm.status}
                      onChange={(e) =>
                        setNewSubCategoryForm({
                          ...newSubCategoryForm,
                          status: e.target.value as "active" | "upcoming",
                        })
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-warm bg-surface-card focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="active">Active Now</option>
                      <option value="upcoming">Upcoming (Coming Soon)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-success-leaf text-on-primary font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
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
