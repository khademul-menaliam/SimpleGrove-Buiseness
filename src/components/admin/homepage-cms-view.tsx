"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  UploadCloud,
  Layers,
  Megaphone,
  ShieldCheck,
  Star,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Upload,
} from "lucide-react";
import { FullCmsData, HeroSlideItem, TrustBadgeItem, ReviewItem } from "@/types/cms";
import { useAdmin } from "./admin-context";

interface HomepageCmsViewProps {
  initialCms: FullCmsData;
}

export function HomepageCmsView({ initialCms }: HomepageCmsViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialCms));
  const hasUnsavedChanges = JSON.stringify(cmsData) !== savedSnapshot;
  const [cmsSubTab, setCmsSubTab] = useState<
    "hero" | "announcement" | "trust" | "reviews"
  >("hero");
  const [isSavingCms, setIsSavingCms] = useState(false);
  const [uploadingSlideIndex, setUploadingSlideIndex] = useState<number | null>(null);
  const [reviewStarFilter, setReviewStarFilter] = useState<string>("all");

  // Ensure heroSlides exists
  const heroSlides = (cmsData.heroSlides && cmsData.heroSlides.length > 0)
    ? cmsData.heroSlides
    : [
        {
          id: "slide-1",
          badge: { en: "✨ NEW ARRIVALS", bn: "✨ NEW ARRIVALS" },
          badgeColor: "bg-secondary text-white",
          title: cmsData.heroBanner?.headline || { en: "Smart Living & Everyday Home Gadgets", bn: "Smart Living & Everyday Home Gadgets" },
          subtitle: cmsData.heroBanner?.subHeadline || { en: "Modern lifestyle utilities, smart electronics & premium aesthetic home decor.", bn: "Modern lifestyle utilities, smart electronics & premium aesthetic home decor." },
          imageUrl: cmsData.heroBanner?.imageUrl || "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
          ctaText: cmsData.heroBanner?.primaryCtaText || { en: "Shop All Gadgets", bn: "Shop All Gadgets" },
          ctaLink: cmsData.heroBanner?.primaryCtaLink || "/shop",
          secondaryCtaText: cmsData.heroBanner?.secondaryCtaText || { en: "⚡ Flash Deals", bn: "⚡ Flash Deals" },
          secondaryCtaLink: cmsData.heroBanner?.secondaryCtaLink || "/flash-sale",
        },
      ];

  const handleSaveCms = async (updatedData?: FullCmsData) => {
    setIsSavingCms(true);
    const payload = updatedData || cmsData;

    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setCmsData(data.data);
        setSavedSnapshot(JSON.stringify(data.data));
        showNotification("success", "Homepage CMS content published live successfully!");
      } else {
        showNotification("error", data.error || "Failed to save CMS settings.");
      }
    } catch {
      showNotification("error", "Network error while saving CMS data.");
    } finally {
      setIsSavingCms(false);
    }
  };

  const handleResetCms = async () => {
    if (!confirm("Are you sure you want to reset all CMS content to default brand settings?")) {
      return;
    }

    try {
      const res = await fetch("/api/admin/cms", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setCmsData(data.data);
        setSavedSnapshot(JSON.stringify(data.data));
        showNotification("success", "CMS reset to factory defaults.");
      }
    } catch {
      showNotification("error", "Failed to reset CMS.");
    }
  };

  const handleSlideImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlideIndex(index);
    try {
      const result = await uploadImage(file, "simplegrove/hero");
      if (result.success && result.url) {
        const updatedSlides = [...heroSlides];
        updatedSlides[index] = {
          ...updatedSlides[index],
          imageUrl: result.url,
        };
        setCmsData({
          ...cmsData,
          heroSlides: updatedSlides,
        });
        showNotification("success", `Slide ${index + 1} image uploaded successfully!`);
      }
    } catch {
      showNotification("error", "Image upload failed.");
    } finally {
      setUploadingSlideIndex(null);
    }
  };

  const updateSlideField = (index: number, field: keyof HeroSlideItem, value: any) => {
    const updatedSlides = [...heroSlides];
    updatedSlides[index] = {
      ...updatedSlides[index],
      [field]: value,
    };
    setCmsData({
      ...cmsData,
      heroSlides: updatedSlides,
    });
  };

  const addHeroSlide = () => {
    const newSlide: HeroSlideItem = {
      id: `slide-${Date.now()}`,
      badge: { en: "✨ NEW PROMO", bn: "✨ NEW PROMO" },
      badgeColor: "bg-secondary text-white",
      title: { en: "Exclusive New Deals", bn: "Exclusive New Deals" },
      subtitle: { en: "Shop verified lifestyle essentials with fast nationwide delivery.", bn: "Shop verified lifestyle essentials with fast nationwide delivery." },
      imageUrl: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
      ctaText: { en: "Explore Now", bn: "Explore Now" },
      ctaLink: "/shop",
      secondaryCtaText: { en: "Flash Deals", bn: "Flash Deals" },
      secondaryCtaLink: "/flash-sale",
    };
    setCmsData({
      ...cmsData,
      heroSlides: [...heroSlides, newSlide],
    });
    showNotification("success", "Added new slide. Don't forget to publish changes!");
  };

  const removeHeroSlide = (index: number) => {
    if (heroSlides.length <= 1) {
      showNotification("error", "You must keep at least 1 hero slide.");
      return;
    }
    const updatedSlides = heroSlides.filter((_, idx) => idx !== index);
    setCmsData({
      ...cmsData,
      heroSlides: updatedSlides,
    });
  };

  const moveSlide = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === heroSlides.length - 1) return;
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    const updatedSlides = [...heroSlides];
    const temp = updatedSlides[index];
    updatedSlides[index] = updatedSlides[targetIdx];
    updatedSlides[targetIdx] = temp;
    setCmsData({
      ...cmsData,
      heroSlides: updatedSlides,
    });
  };

  // Filtered reviews
  const filteredReviews = (cmsData.customerReviews || []).filter((rev) => {
    if (reviewStarFilter === "all") return true;
    return rev.rating === parseInt(reviewStarFilter);
  });

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Homepage Banners & Sections</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Easily update the main slider photos, top announcement strip, trust badges, and customer reviews shown on your homepage.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetCms}
            className="px-3.5 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={() => handleSaveCms()}
            disabled={isSavingCms}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSavingCms ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4 text-white" />
            )}
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* CMS Section Sub-tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: "hero", label: "1. Hero Slider", icon: Layers, tip: "These large sliding banners appear at the very top of your homepage. Upload wide landscape photos for best results." },
          { key: "announcement", label: "2. Top Announcement", icon: Megaphone, tip: "The slim message bar shown above your site header — great for flash sales, free delivery offers, or holiday notices." },
          { key: "trust", label: "3. Trust Badges", icon: ShieldCheck, tip: "Short promises like 'Fast Delivery' or 'Cash on Delivery' that help new shoppers trust your store." },
          { key: "reviews", label: "4. Customer Reviews", icon: Star, tip: "Highlight positive feedback from real buyers to build confidence on your homepage." },
        ].map((sub) => {
          const SubIcon = sub.icon;
          const isActive = cmsSubTab === sub.key;
          return (
            <button
              key={sub.key}
              type="button"
              onClick={() => setCmsSubTab(sub.key as any)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white border border-gray-200/80 text-gray-700 hover:bg-gray-50 hover:text-blue-600"
              }`}
            >
              <SubIcon className="w-4 h-4 shrink-0" />
              <span>{sub.label}</span>
            </button>
          );
        })}
      </div>

      {/* Plain-English Helper Tip for Active Tab */}
      <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl px-4 py-3 text-xs text-blue-900 flex items-start gap-2.5">
        <span className="font-bold text-blue-600 shrink-0">Tip:</span>
        <span>
          {cmsSubTab === "hero" && "These large sliding banners appear at the very top of your homepage. Upload wide landscape photos (e.g. 1600×600px) and keep titles short."}
          {cmsSubTab === "announcement" && "This slim bar appears at the very top of every page — ideal for promo codes, free delivery offers, or urgent notices."}
          {cmsSubTab === "trust" && "These short badges reassure shoppers (e.g. Cash on Delivery, 7-Day Return, 100% Authentic)."}
          {cmsSubTab === "reviews" && "Add or edit featured customer reviews shown on the homepage to boost buyer trust."}
        </span>
      </div>

      {/* 1. HERO BANNER CAROUSEL CMS */}
      {cmsSubTab === "hero" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-surface-card p-4 rounded-xl border border-border-warm">
            <div>
              <h3 className="text-sm font-bold text-primary">Carousel Slides ({heroSlides.length})</h3>
              <p className="text-xs text-muted-olive">Add, edit, or reorder slides for the main homepage carousel.</p>
            </div>
            <button
              type="button"
              onClick={addHeroSlide}
              className="px-3.5 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>Add New Slide</span>
            </button>
          </div>

          <div className="space-y-5">
            {heroSlides.map((slide, idx) => {
              const badgeText = typeof slide.badge === "string" ? slide.badge : slide.badge?.en || "";
              const titleText = typeof slide.title === "string" ? slide.title : slide.title?.en || "";
              const subtitleText = typeof slide.subtitle === "string" ? slide.subtitle : slide.subtitle?.en || "";
              const ctaText = typeof slide.ctaText === "string" ? slide.ctaText : slide.ctaText?.en || "Shop Now";
              const secCtaText = typeof slide.secondaryCtaText === "string" ? slide.secondaryCtaText : slide.secondaryCtaText?.en || "⚡ Flash Deals";

              return (
                <div
                  key={slide.id || idx}
                  className="bg-surface-card rounded-2xl border border-border-warm p-5 sm:p-6 shadow-xs space-y-4 relative"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-warm">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-primary">Slide #{idx + 1}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary font-semibold">
                        {badgeText || "No Badge"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, "up")}
                        disabled={idx === 0}
                        aria-label="Move Slide Up"
                        className="p-1.5 rounded-lg border border-border-warm hover:bg-surface-subtle disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4 text-primary" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, "down")}
                        disabled={idx === heroSlides.length - 1}
                        aria-label="Move Slide Down"
                        className="p-1.5 rounded-lg border border-border-warm hover:bg-surface-subtle disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4 text-primary" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeHeroSlide(idx)}
                        aria-label="Delete Slide"
                        className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 border border-destructive/20 cursor-pointer ml-2"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Compact Image Preview & Controls */}
                    <div className="p-3.5 bg-surface-subtle/70 rounded-xl border border-border-warm flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      {/* Small Thumbnail Preview */}
                      <div className="relative w-36 h-20 rounded-lg overflow-hidden bg-surface-card border border-border-warm shrink-0 shadow-2xs">
                        {slide.imageUrl ? (
                          <Image
                            src={slide.imageUrl}
                            alt={titleText}
                            fill
                            className="object-cover"
                            sizes="144px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-olive text-[11px]">
                            No Image Set
                          </div>
                        )}
                        {uploadingSlideIndex === idx && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[10px] gap-1.5">
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Uploading...</span>
                          </div>
                        )}
                      </div>

                      {/* Image Upload and Direct URL Controls */}
                      <div className="flex-1 w-full space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <label className="text-xs font-bold text-primary block">Slide Banner Image</label>
                            <span className="text-[11px] text-muted-olive">Recommended: wide banner (1920×600px). Shown cleanly without text overlay.</span>
                          </div>
                          <label className="px-3 py-1.5 rounded-lg bg-surface-card hover:bg-surface-warm border border-border-warm text-xs font-semibold text-primary cursor-pointer flex items-center gap-1.5 shadow-2xs transition-colors shrink-0">
                            <Upload className="w-3.5 h-3.5 text-primary" />
                            <span>Upload Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleSlideImageUpload(idx, e)}
                            />
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-muted-olive shrink-0">Direct URL:</span>
                          <input
                            type="text"
                            value={slide.imageUrl}
                            onChange={(e) => updateSlideField(idx, "imageUrl", e.target.value)}
                            placeholder="https://..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-border-warm bg-surface-card text-xs text-neutral-900 focus:outline-none focus:ring-1 focus:ring-primary/30"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Destination Link & Accessibility Label */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-bold text-primary mb-1">
                          Where Clicking This Banner Goes
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={
                              ["/shop", "/flash-sale", "/best-sellers", "/combo-offers"].includes(slide.ctaLink || "")
                                ? slide.ctaLink
                                : "__custom__"
                            }
                            onChange={(e) => {
                              if (e.target.value !== "__custom__") {
                                updateSlideField(idx, "ctaLink", e.target.value);
                              }
                            }}
                            className="px-2.5 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary cursor-pointer shrink-0"
                          >
                            <option value="/shop">All Products</option>
                            <option value="/flash-sale">Flash Sale</option>
                            <option value="/best-sellers">Best Sellers</option>
                            <option value="/combo-offers">Combo Offers</option>
                            <option value="__custom__">Custom Link</option>
                          </select>
                          <input
                            type="text"
                            placeholder="/shop or /category/..."
                            value={slide.ctaLink || ""}
                            onChange={(e) => updateSlideField(idx, "ctaLink", e.target.value)}
                            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-primary mb-1">
                          Banner Label (for SEO &amp; Admin Reference)
                        </label>
                        <input
                          type="text"
                          value={titleText}
                          onChange={(e) =>
                            updateSlideField(idx, "title", { en: e.target.value, bn: e.target.value })
                          }
                          placeholder="e.g. Eid Flash Sale Banner"
                          className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. ANNOUNCEMENT BAR CMS */}
      {cmsSubTab === "announcement" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">Top Announcement Bar</h3>
              <p className="text-xs text-muted-olive">Header alert banner visible at the top of all storefront pages.</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={cmsData.announcementBar?.enabled ?? true}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-primary rounded"
              />
              <span className="text-xs font-bold text-primary">Enable Bar</span>
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Badge Tag</label>
              <input
                type="text"
                value={cmsData.announcementBar?.badge?.en || "LIMITED TIME OFFER"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      badge: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">Announcement Message</label>
              <input
                type="text"
                value={cmsData.announcementBar?.text?.en || "Free Nationwide Delivery on all orders with 3+ items!"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      text: { en: e.target.value, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">Action Link Text</label>
                <input
                  type="text"
                  value={cmsData.announcementBar?.linkText?.en || "Shop Now"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      announcementBar: {
                        ...cmsData.announcementBar,
                        linkText: { en: e.target.value, bn: e.target.value },
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">Action Link URL</label>
                <input
                  type="text"
                  value={cmsData.announcementBar?.linkUrl || "/shop"}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      announcementBar: {
                        ...cmsData.announcementBar,
                        linkUrl: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TRUST ASSURANCE STRIP CMS */}
      {cmsSubTab === "trust" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-5">
          <div className="border-b border-border-warm pb-3">
            <h3 className="font-headline-sm text-base font-bold text-primary">Trust Assurance Strip (4 Pillars)</h3>
            <p className="text-xs text-muted-olive">Four core guarantee cards displayed directly above the footer.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(cmsData.trustBadges || []).map((badge, idx) => {
              const titleText = typeof badge.title === "string" ? badge.title : badge.title?.en || "";
              const descText = typeof badge.description === "string" ? badge.description : badge.description?.en || "";

              return (
                <div key={badge.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-primary">Badge Card #{idx + 1}</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-muted-olive mb-1">Title</label>
                    <input
                      type="text"
                      value={titleText}
                      onChange={(e) => {
                        const updated = [...(cmsData.trustBadges || [])];
                        updated[idx] = {
                          ...updated[idx],
                          title: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bold text-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-muted-olive mb-1">Description</label>
                    <input
                      type="text"
                      value={descText}
                      onChange={(e) => {
                        const updated = [...(cmsData.trustBadges || [])];
                        updated[idx] = {
                          ...updated[idx],
                          description: { en: e.target.value, bn: e.target.value },
                        };
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CUSTOMER REVIEWS */}
      {cmsSubTab === "reviews" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-warm pb-3">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">Customer Reviews Manager</h3>
              <p className="text-xs text-muted-olive">Manage verified buyer testimonials and ratings.</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={reviewStarFilter}
                onChange={(e) => setReviewStarFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              >
                <option value="all">All Ratings</option>
                <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                <option value="3">⭐⭐⭐ (3 Stars)</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  const newReview: ReviewItem = {
                    id: `rev-${Date.now()}`,
                    name: "Verified Customer",
                    rating: 5,
                    comment: "Excellent product quality and very fast delivery!",
                    isVerified: true,
                    date: new Date().toLocaleDateString(),
                  };
                  setCmsData({
                    ...cmsData,
                    customerReviews: [newReview, ...(cmsData.customerReviews || [])],
                  });
                  showNotification("success", "Added new review item.");
                }}
                className="px-3.5 py-1.5 rounded-xl bg-secondary text-white font-bold text-xs hover:opacity-90 flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Add Review</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredReviews.map((review, idx) => {
              const nameText = typeof review.name === "string" ? review.name : review.name?.en || "Customer";
              const commentText = typeof review.comment === "string" ? review.comment : review.comment?.en || "";

              return (
                <div key={review.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={nameText}
                        onChange={(e) => {
                          const updated = [...(cmsData.customerReviews || [])];
                          const actualIdx = (cmsData.customerReviews || []).findIndex((r) => r.id === review.id);
                          if (actualIdx !== -1) {
                            updated[actualIdx] = { ...updated[actualIdx], name: e.target.value };
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }
                        }}
                        placeholder="Customer Name"
                        className="px-3 py-1 rounded-lg border border-border-warm bg-white text-xs font-bold"
                      />
                      <select
                        value={review.rating}
                        onChange={(e) => {
                          const updated = [...(cmsData.customerReviews || [])];
                          const actualIdx = (cmsData.customerReviews || []).findIndex((r) => r.id === review.id);
                          if (actualIdx !== -1) {
                            updated[actualIdx] = { ...updated[actualIdx], rating: parseInt(e.target.value) };
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }
                        }}
                        className="px-2 py-1 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                      >
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const updated = (cmsData.customerReviews || []).filter((r) => r.id !== review.id);
                        setCmsData({ ...cmsData, customerReviews: updated });
                      }}
                      className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => {
                      const updated = [...(cmsData.customerReviews || [])];
                      const actualIdx = (cmsData.customerReviews || []).findIndex((r) => r.id === review.id);
                      if (actualIdx !== -1) {
                        updated[actualIdx] = { ...updated[actualIdx], comment: e.target.value };
                        setCmsData({ ...cmsData, customerReviews: updated });
                      }
                    }}
                    placeholder="Customer review comment..."
                    className="w-full px-3 py-2 rounded-lg border border-border-warm bg-white text-xs"
                  />
                </div>
              );
            })}
            {filteredReviews.length === 0 && (
              <p className="text-center text-xs text-muted-olive py-6">No customer reviews found in this filter.</p>
            )}
          </div>
        </div>
      )}

      {/* Sticky Bottom Save Bar */}
      <div
        className={`sticky bottom-4 z-20 backdrop-blur-xs border rounded-xl p-3.5 shadow-lg flex items-center justify-between gap-3 transition-colors ${
          hasUnsavedChanges
            ? "bg-amber-50/95 border-amber-300"
            : "bg-white/95 border-gray-200"
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-medium">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              hasUnsavedChanges ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
            }`}
          />
          <span className={hasUnsavedChanges ? "text-amber-900" : "text-gray-600"}>
            {hasUnsavedChanges
              ? "You have unsaved changes — click Publish Changes to update the live store."
              : "All homepage changes are published live."}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSaveCms()}
          disabled={isSavingCms}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <UploadCloud className="w-4 h-4" />
          )}
          <span>Publish Changes</span>
        </button>
      </div>
    </div>
  );
}
