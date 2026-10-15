"use client";

import React, { useState } from "react";
import { FullCmsData } from "@/types/cms";
import { useAdmin } from "./admin-context";

interface HomepageCmsViewProps {
  initialCms: FullCmsData;
}

export function HomepageCmsView({ initialCms }: HomepageCmsViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);
  const [cmsSubTab, setCmsSubTab] = useState<
    "hero" | "announcement" | "trust" | "sections" | "brand" | "teaser" | "reviews"
  >("hero");
  const [isSavingCms, setIsSavingCms] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [reviewStarFilter, setReviewStarFilter] = useState<string>("all");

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
        showNotification("success", "CMS reset to factory defaults.");
      }
    } catch {
      showNotification("error", "Failed to reset CMS.");
    }
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    const result = await uploadImage(file, "simplegrove/hero");
    if (result.success && result.url) {
      setCmsData((prev) => ({
        ...prev,
        heroBanner: { ...prev.heroBanner, imageUrl: result.url! },
      }));
    }
    setIsUploadingImage(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Homepage Bilingual CMS</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Update any text, banners, and collections for both English & বাংলা live on the storefront.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetCms}
            className="px-3 py-1.5 rounded-xl border border-border-warm text-xs font-semibold text-muted-olive hover:text-destructive transition-colors cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            onClick={() => handleSaveCms()}
            disabled={isSavingCms}
            className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSavingCms ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">publish</span>
            )}
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* CMS Section Sub-tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { key: "hero", label: "1. Hero Banner" },
          { key: "announcement", label: "2. Announcement Bar" },
          { key: "trust", label: "3. Trust Badges" },
          { key: "sections", label: "4. Featured Sections" },
          { key: "brand", label: "5. Brand Promise" },
          { key: "teaser", label: "6. Teaser Strip" },
          { key: "reviews", label: "7. Customer Reviews" },
        ].map((sub) => (
          <button
            key={sub.key}
            onClick={() => setCmsSubTab(sub.key as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              cmsSubTab === sub.key
                ? "bg-primary text-on-primary shadow-xs"
                : "bg-surface-card border border-border-warm text-primary hover:bg-surface-warm"
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {/* 1. HERO BANNER CMS */}
      {cmsSubTab === "hero" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Hero Section Setup
          </h3>

          {/* Pill Badge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Pill Badge (English)
              </label>
              <input
                type="text"
                value={cmsData.heroBanner.pillBadge.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      pillBadge: { ...cmsData.heroBanner.pillBadge, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Pill Badge (বাংলা - Bengali)
              </label>
              <input
                type="text"
                value={cmsData.heroBanner.pillBadge.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      pillBadge: { ...cmsData.heroBanner.pillBadge, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          {/* Main Headline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Main Headline (English)
              </label>
              <input
                type="text"
                value={cmsData.heroBanner.headline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      headline: { ...cmsData.heroBanner.headline, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Main Headline (বাংলা - Bengali)
              </label>
              <input
                type="text"
                value={cmsData.heroBanner.headline.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      headline: { ...cmsData.heroBanner.headline, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
              />
            </div>
          </div>

          {/* Sub Headline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Sub-Headline / Description (English)
              </label>
              <textarea
                rows={3}
                value={cmsData.heroBanner.subHeadline.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      subHeadline: { ...cmsData.heroBanner.subHeadline, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Sub-Headline / Description (বাংলা - Bengali)
              </label>
              <textarea
                rows={3}
                value={cmsData.heroBanner.subHeadline.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: {
                      ...cmsData.heroBanner,
                      subHeadline: { ...cmsData.heroBanner.subHeadline, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          {/* Primary & Secondary CTA Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border-warm/60">
            <div className="space-y-3 p-4 rounded-xl bg-surface-subtle">
              <p className="text-xs font-bold text-primary">Primary CTA Button</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Button Text (EN)"
                  value={cmsData.heroBanner.primaryCtaText.en}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      heroBanner: {
                        ...cmsData.heroBanner,
                        primaryCtaText: { ...cmsData.heroBanner.primaryCtaText, en: e.target.value },
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="বাটন টেক্সট (BN)"
                  value={cmsData.heroBanner.primaryCtaText.bn}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      heroBanner: {
                        ...cmsData.heroBanner,
                        primaryCtaText: { ...cmsData.heroBanner.primaryCtaText, bn: e.target.value },
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                />
              </div>
              <input
                type="text"
                placeholder="Link URL (e.g. /shop?category=baby-care)"
                value={cmsData.heroBanner.primaryCtaLink}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: { ...cmsData.heroBanner, primaryCtaLink: e.target.value },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
              />
            </div>

            <div className="space-y-3 p-4 rounded-xl bg-surface-subtle">
              <p className="text-xs font-bold text-primary">Secondary CTA Button</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Button Text (EN)"
                  value={cmsData.heroBanner.secondaryCtaText.en}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      heroBanner: {
                        ...cmsData.heroBanner,
                        secondaryCtaText: { ...cmsData.heroBanner.secondaryCtaText, en: e.target.value },
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="বাটন টেক্সট (BN)"
                  value={cmsData.heroBanner.secondaryCtaText.bn}
                  onChange={(e) =>
                    setCmsData({
                      ...cmsData,
                      heroBanner: {
                        ...cmsData.heroBanner,
                        secondaryCtaText: { ...cmsData.heroBanner.secondaryCtaText, bn: e.target.value },
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                />
              </div>
              <input
                type="text"
                placeholder="Link URL (e.g. /shop)"
                value={cmsData.heroBanner.secondaryCtaLink}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    heroBanner: { ...cmsData.heroBanner, secondaryCtaLink: e.target.value },
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
              />
            </div>
          </div>

          {/* Hero Showcase Image & Overlay Card */}
          <div className="pt-4 border-t border-border-warm/60 space-y-4">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">
              Hero Visual Showcase & Floating Card
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-primary">
                  Showcase Image (URL or Upload Direct File)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://... or upload below"
                    value={cmsData.heroBanner.imageUrl}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: { ...cmsData.heroBanner, imageUrl: e.target.value },
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-white text-xs font-mono"
                  />
                  <label className="px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep flex items-center gap-1.5 shrink-0 shadow-xs">
                    {isUploadingImage ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingImage}
                      className="hidden"
                      onChange={handleHeroFileUpload}
                    />
                  </label>
                </div>

                {/* Image Preview Thumbnail */}
                {cmsData.heroBanner.imageUrl && (
                  <div className="relative w-full h-36 rounded-xl overflow-hidden border border-border-warm bg-surface-subtle group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cmsData.heroBanner.imageUrl}
                      alt="Hero Showcase Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">Current Hero Showcase Image</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-surface-subtle border border-border-warm">
                <p className="text-xs font-bold text-primary">Floating Card Overlay Text</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Badge (EN)"
                    value={cmsData.heroBanner.cardBadge?.en || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardBadge: { ...(cmsData.heroBanner.cardBadge || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="ব্যাজ (BN)"
                    value={cmsData.heroBanner.cardBadge?.bn || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardBadge: { ...(cmsData.heroBanner.cardBadge || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Card Title (EN)"
                    value={cmsData.heroBanner.cardTitle?.en || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardTitle: { ...(cmsData.heroBanner.cardTitle || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="কার্ড শিরোনাম (BN)"
                    value={cmsData.heroBanner.cardTitle?.bn || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardTitle: { ...(cmsData.heroBanner.cardTitle || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Subtitle (EN)"
                    value={cmsData.heroBanner.cardSubtitle?.en || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardSubtitle: { ...(cmsData.heroBanner.cardSubtitle || { en: "", bn: "" }), en: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="সাবটাইটেল (BN)"
                    value={cmsData.heroBanner.cardSubtitle?.bn || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        heroBanner: {
                          ...cmsData.heroBanner,
                          cardSubtitle: { ...(cmsData.heroBanner.cardSubtitle || { en: "", bn: "" }), bn: e.target.value },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3 Quick Highlight Cards (Below Hero) */}
          <div className="pt-4 border-t border-border-warm/60 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-primary uppercase tracking-wider">
                3 Quick Highlight / Trust Cards (Below Hero)
              </h4>
              <p className="text-[11px] text-muted-olive">
                Customize the 3 cards displayed directly below the hero headline (e.g. 100% Authentic & Safe, Free Shipping On Pre-Payment, COD Available).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(cmsData.heroBanner.metrics || []).map((metric, mIdx) => (
                <div key={metric.id || mIdx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                  <span className="text-xs font-bold text-primary">Highlight Card #{mIdx + 1}</span>

                  <div>
                    <label className="block text-[10px] font-semibold text-primary mb-0.5">Main Highlight / Value</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="Value (EN - e.g. 100%)"
                        value={metric.value.en}
                        onChange={(e) => {
                          const updated = [...cmsData.heroBanner.metrics];
                          updated[mIdx] = {
                            ...updated[mIdx],
                            value: { ...updated[mIdx].value, en: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            heroBanner: { ...cmsData.heroBanner, metrics: updated },
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                      />
                      <input
                        type="text"
                        placeholder="ভ্যালু (BN - e.g. ১০০%)"
                        value={metric.value.bn}
                        onChange={(e) => {
                          const updated = [...cmsData.heroBanner.metrics];
                          updated[mIdx] = {
                            ...updated[mIdx],
                            value: { ...updated[mIdx].value, bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            heroBanner: { ...cmsData.heroBanner, metrics: updated },
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-primary mb-0.5">Subtitle / Label</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="Label (EN - e.g. Authentic & Safe)"
                        value={metric.label.en}
                        onChange={(e) => {
                          const updated = [...cmsData.heroBanner.metrics];
                          updated[mIdx] = {
                            ...updated[mIdx],
                            label: { ...updated[mIdx].label, en: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            heroBanner: { ...cmsData.heroBanner, metrics: updated },
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-border-warm bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="লেবেল (BN - e.g. অথেনটিক ও সেফ)"
                        value={metric.label.bn}
                        onChange={(e) => {
                          const updated = [...cmsData.heroBanner.metrics];
                          updated[mIdx] = {
                            ...updated[mIdx],
                            label: { ...updated[mIdx].label, bn: e.target.value },
                          };
                          setCmsData({
                            ...cmsData,
                            heroBanner: { ...cmsData.heroBanner, metrics: updated },
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. ANNOUNCEMENT BAR CMS */}
      {cmsSubTab === "announcement" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <h3 className="font-headline-sm text-base font-bold text-primary">
              Top Announcement Bar
            </h3>
            <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={cmsData.announcementBar.enabled}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: { ...cmsData.announcementBar, enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 rounded text-primary"
              />
              <span>Show Announcement Bar</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Badge Text (English)</label>
              <input
                type="text"
                value={cmsData.announcementBar.badge.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      badge: { ...cmsData.announcementBar.badge, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Badge Text (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.announcementBar.badge.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      badge: { ...cmsData.announcementBar.badge, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Message Text (English)</label>
              <input
                type="text"
                value={cmsData.announcementBar.text.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      text: { ...cmsData.announcementBar.text, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Message Text (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.announcementBar.text.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      text: { ...cmsData.announcementBar.text, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Action Button Text (EN)</label>
              <input
                type="text"
                value={cmsData.announcementBar.linkText.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      linkText: { ...cmsData.announcementBar.linkText, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Action Button Text (BN)</label>
              <input
                type="text"
                value={cmsData.announcementBar.linkText.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: {
                      ...cmsData.announcementBar,
                      linkText: { ...cmsData.announcementBar.linkText, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Link URL</label>
              <input
                type="text"
                value={cmsData.announcementBar.linkUrl}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    announcementBar: { ...cmsData.announcementBar, linkUrl: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. TRUST BADGES CMS */}
      {cmsSubTab === "trust" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Trust & Value Badges (4 Feature Strip)
          </h3>

          <div className="space-y-4">
            {cmsData.trustBadges.map((badge, idx) => (
              <div key={badge.id || idx} className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Badge #{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-muted-olive font-semibold">Icon:</label>
                    <input
                      type="text"
                      value={badge.icon}
                      onChange={(e) => {
                        const updated = [...cmsData.trustBadges];
                        updated[idx].icon = e.target.value;
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="px-2 py-1 rounded border border-border-warm bg-white text-xs w-36 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Title (English)</label>
                    <input
                      type="text"
                      value={badge.title.en}
                      onChange={(e) => {
                        const updated = [...cmsData.trustBadges];
                        updated[idx].title.en = e.target.value;
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={badge.title.bn}
                      onChange={(e) => {
                        const updated = [...cmsData.trustBadges];
                        updated[idx].title.bn = e.target.value;
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Description (English)</label>
                    <input
                      type="text"
                      value={badge.description.en}
                      onChange={(e) => {
                        const updated = [...cmsData.trustBadges];
                        updated[idx].description.en = e.target.value;
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Description (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={badge.description.bn}
                      onChange={(e) => {
                        const updated = [...cmsData.trustBadges];
                        updated[idx].description.bn = e.target.value;
                        setCmsData({ ...cmsData, trustBadges: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. FEATURED PRODUCT SECTIONS CMS */}
      {cmsSubTab === "sections" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Featured Category Product Sections
          </h3>

          <div className="space-y-6">
            {cmsData.featuredSections.map((sec, idx) => (
              <div key={sec.id || idx} className="p-5 rounded-xl bg-surface-subtle border border-border-warm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm/60 pb-2">
                  <span className="text-xs font-bold text-primary">Section #{idx + 1} ({sec.categorySlug})</span>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-muted-olive font-semibold">Category Slug:</label>
                    <input
                      type="text"
                      value={sec.categorySlug}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].categorySlug = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="px-2 py-1 rounded border border-border-warm bg-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Tag (English)</label>
                    <input
                      type="text"
                      value={sec.tag.en}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].tag.en = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Tag (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={sec.tag.bn}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].tag.bn = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Section Title (English)</label>
                    <input
                      type="text"
                      value={sec.title.en}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].title.en = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Section Title (বাংলা - Bengali)</label>
                    <input
                      type="text"
                      value={sec.title.bn}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].title.bn = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Description (English)</label>
                    <textarea
                      rows={2}
                      value={sec.description.en}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].description.en = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary mb-1">Description (বাংলা - Bengali)</label>
                    <textarea
                      rows={2}
                      value={sec.description.bn}
                      onChange={(e) => {
                        const updated = [...cmsData.featuredSections];
                        updated[idx].description.bn = e.target.value;
                        setCmsData({ ...cmsData, featuredSections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. BRAND PROMISE CMS */}
      {cmsSubTab === "brand" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <h3 className="font-headline-sm text-base font-bold text-primary border-b border-border-warm pb-3">
            Brand Promise & Quality Guarantee Section
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Tag (English)</label>
              <input
                type="text"
                value={cmsData.brandPromise.tag.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, tag: { ...cmsData.brandPromise.tag, en: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Tag (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.brandPromise.tag.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, tag: { ...cmsData.brandPromise.tag, bn: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Title (English)</label>
              <input
                type="text"
                value={cmsData.brandPromise.title.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, title: { ...cmsData.brandPromise.title, en: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Title (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.brandPromise.title.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, title: { ...cmsData.brandPromise.title, bn: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Quote Paragraph (English)</label>
              <textarea
                rows={4}
                value={cmsData.brandPromise.quote.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, quote: { ...cmsData.brandPromise.quote, en: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Quote Paragraph (বাংলা - Bengali)</label>
              <textarea
                rows={4}
                value={cmsData.brandPromise.quote.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    brandPromise: { ...cmsData.brandPromise, quote: { ...cmsData.brandPromise.quote, bn: e.target.value } },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>
        </div>
      )}

      {/* 6. TEASER STRIP CMS */}
      {cmsSubTab === "teaser" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <h3 className="font-headline-sm text-base font-bold text-primary">
              Future Collection Teaser Strip
            </h3>
            <label className="flex items-center gap-2 text-xs font-bold text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={cmsData.teaserBanner.enabled}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    teaserBanner: { ...cmsData.teaserBanner, enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 rounded text-primary"
              />
              <span>Show Teaser Strip</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Title (English)</label>
              <input
                type="text"
                value={cmsData.teaserBanner.title.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    teaserBanner: {
                      ...cmsData.teaserBanner,
                      title: { ...cmsData.teaserBanner.title, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Title (বাংলা - Bengali)</label>
              <input
                type="text"
                value={cmsData.teaserBanner.title.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    teaserBanner: {
                      ...cmsData.teaserBanner,
                      title: { ...cmsData.teaserBanner.title, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold font-bangla"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Description (English)</label>
              <textarea
                rows={2}
                value={cmsData.teaserBanner.description.en}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    teaserBanner: {
                      ...cmsData.teaserBanner,
                      description: { ...cmsData.teaserBanner.description, en: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-primary mb-1">Description (বাংলা - Bengali)</label>
              <textarea
                rows={2}
                value={cmsData.teaserBanner.description.bn}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    teaserBanner: {
                      ...cmsData.teaserBanner,
                      description: { ...cmsData.teaserBanner.description, bn: e.target.value },
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
              />
            </div>
          </div>
        </div>
      )}

      {/* 7. CUSTOMER REVIEWS CMS */}
      {cmsSubTab === "reviews" && (
        <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-warm pb-4">
            <div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                Customer Testimonials & Verified Reviews
              </h3>
              <p className="text-xs text-muted-olive mt-0.5">
                Manage real customer feedback, star ratings, and decide which reviews appear on the homepage.
              </p>
            </div>

            <button
              onClick={() => {
                const newReview = {
                  id: `rev-${Date.now()}`,
                  name: { en: "Customer Name", bn: "গ্রাহকের নাম" },
                  location: { en: "Dhaka, Bangladesh", bn: "ঢাকা, বাংলাদেশ" },
                  rating: 5,
                  comment: "“Excellent product quality, fast delivery and authentic experience!”",
                  isVerified: true,
                  featured: true,
                  date: new Date().toISOString().split("T")[0],
                };
                setCmsData({
                  ...cmsData,
                  customerReviews: [newReview, ...cmsData.customerReviews],
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add New Review</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="font-semibold text-muted-olive mr-1">Filter Reviews:</span>
            {[
              { key: "all", label: "All Reviews" },
              { key: "5", label: "5 Stars (★★★★★)" },
              { key: "4", label: "4 Stars (★★★★☆)" },
              { key: "3", label: "3 Stars (★★★☆☆)" },
              { key: "featured", label: "Featured on Homepage" },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setReviewStarFilter(filter.key)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  reviewStarFilter === filter.key
                    ? "bg-primary text-on-primary shadow-xs"
                    : "bg-surface-subtle text-primary border border-border-warm hover:bg-surface-warm"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {cmsData.customerReviews
              .filter((r) => {
                if (reviewStarFilter === "all") return true;
                if (reviewStarFilter === "featured") return r.featured !== false;
                return r.rating === parseInt(reviewStarFilter, 10);
              })
              .map((rev) => {
                const origIndex = cmsData.customerReviews.findIndex((item) => item.id === rev.id);
                const idx = origIndex !== -1 ? origIndex : 0;
                const commentValue =
                  typeof rev.comment === "string"
                    ? rev.comment
                    : (rev.comment as any)?.en || (rev.comment as any)?.bn || "";
                const nameEn = typeof rev.name === "object" ? rev.name.en : rev.name;
                const nameBn = typeof rev.name === "object" ? rev.name.bn : rev.name;
                const locEn = typeof rev.location === "object" ? rev.location.en : rev.location || "";
                const locBn = typeof rev.location === "object" ? rev.location.bn : rev.location || "";

                return (
                  <div key={rev.id || idx} className="p-5 rounded-2xl bg-surface-subtle border border-border-warm space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/60 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-primary">Review #{idx + 1}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => {
                                const updated = [...cmsData.customerReviews];
                                updated[idx].rating = star;
                                setCmsData({ ...cmsData, customerReviews: updated });
                              }}
                              className={`text-[16px] cursor-pointer ${
                                star <= (rev.rating || 5) ? "text-amber-500" : "text-neutral-300"
                              }`}
                            >
                              ★
                            </button>
                          ))}
                          <span className="text-xs font-bold text-neutral-700 ml-1">
                            {rev.rating || 5}.0 Stars
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-1.5 text-xs text-primary font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rev.isVerified}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].isVerified = e.target.checked;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="rounded border-border-warm text-primary focus:ring-0"
                          />
                          <span>Verified Buyer</span>
                        </label>

                        <label className="flex items-center gap-1.5 text-xs text-primary font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rev.featured !== false}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              updated[idx].featured = e.target.checked;
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="rounded border-border-warm text-primary focus:ring-0"
                          />
                          <span>Show on Homepage</span>
                        </label>

                        <button
                          onClick={() => {
                            const updated = cmsData.customerReviews.filter((_, i) => i !== idx);
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }}
                          className="text-xs text-destructive hover:underline font-semibold cursor-pointer ml-2"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Customer Name (EN)</label>
                        <input
                          type="text"
                          value={nameEn}
                          onChange={(e) => {
                            const updated = [...cmsData.customerReviews];
                            if (typeof updated[idx].name === "object") {
                              (updated[idx].name as any).en = e.target.value;
                            } else {
                              updated[idx].name = e.target.value;
                            }
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Customer Name (BN)</label>
                        <input
                          type="text"
                          value={nameBn}
                          onChange={(e) => {
                            const updated = [...cmsData.customerReviews];
                            if (typeof updated[idx].name === "object") {
                              (updated[idx].name as any).bn = e.target.value;
                            } else {
                              updated[idx].name = e.target.value;
                            }
                            setCmsData({ ...cmsData, customerReviews: updated });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-semibold font-bangla"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-primary mb-1">Location / City</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            placeholder="Location (EN)"
                            value={locEn}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              if (typeof updated[idx].location === "object") {
                                (updated[idx].location as any).en = e.target.value;
                              } else {
                                updated[idx].location = { en: e.target.value, bn: locBn };
                              }
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="লোকেশন (BN)"
                            value={locBn}
                            onChange={(e) => {
                              const updated = [...cmsData.customerReviews];
                              if (typeof updated[idx].location === "object") {
                                (updated[idx].location as any).bn = e.target.value;
                              } else {
                                updated[idx].location = { en: locEn, bn: e.target.value };
                              }
                              setCmsData({ ...cmsData, customerReviews: updated });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-border-warm bg-white text-xs font-bangla"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Single Unified Review Comment */}
                    <div>
                      <label className="block text-[11px] font-semibold text-primary mb-1">
                        Review Comment (English / বাংলা / Any Language)
                      </label>
                      <textarea
                        rows={2}
                        value={commentValue}
                        onChange={(e) => {
                          const updated = [...cmsData.customerReviews];
                          updated[idx].comment = e.target.value;
                          setCmsData({ ...cmsData, customerReviews: updated });
                        }}
                        placeholder="Write customer review..."
                        className="w-full px-3 py-2 rounded-xl border border-border-warm bg-white text-xs"
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
