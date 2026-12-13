"use client";

import React, { useState } from "react";
import { FullCmsData } from "@/types/cms";
import { useAdmin } from "./admin-context";

interface SettingsViewProps {
  initialCms: FullCmsData;
}

// Reusable Bulletproof Toggle Switch Component
function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        checked ? "bg-primary" : "bg-stone-300"
      }`}
    >
      <span className="sr-only">{label || "Toggle"}</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function SettingsView({ initialCms }: SettingsViewProps) {
  const { showNotification } = useAdmin();
  const [cmsData, setCmsData] = useState<FullCmsData>(initialCms);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialCms));
  const hasUnsavedChanges = JSON.stringify(cmsData) !== savedSnapshot;
  const [isSavingCms, setIsSavingCms] = useState(false);
  const [activeTab, setActiveTab] = useState<"contact" | "delivery" | "seo" | "advanced">("contact");

  const handleSaveSettings = async () => {
    setIsSavingCms(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cmsData),
      });
      const data = await res.json();

      if (data.success) {
        setCmsData(data.data);
        setSavedSnapshot(JSON.stringify(data.data));
        showNotification("success", "Settings & Analytics updated successfully!");
      } else {
        showNotification("error", data.error || "Failed to save settings.");
      }
    } catch {
      showNotification("error", "Network error while saving settings.");
    } finally {
      setIsSavingCms(false);
    }
  };

  const settings = cmsData.siteSettings;

  return (
    <div className="space-y-6">
      {/* Top Header with Save Button */}
      <div className="bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Store & Marketing Settings</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Update your phone/address, delivery charges, Google preview text, and optional ad tracking pixels.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={isSavingCms}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          <span>Save Changes</span>
        </button>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: "contact", label: "1. Store Contact & Address" },
          { key: "delivery", label: "2. Delivery Charges" },
          { key: "seo", label: "3. Google & Social Preview" },
          { key: "advanced", label: "4. Tracking Pixels & Reset" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.key
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white border border-gray-200/80 text-gray-700 hover:bg-gray-50 hover:text-blue-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Plain-English Helper Tip */}
      <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl px-4 py-3 text-xs text-blue-900 flex items-start gap-2.5">
        <span className="font-bold text-blue-600 shrink-0">Tip:</span>
        <span>
          {activeTab === "contact" && "These details appear in your website footer, Contact page, and customer order emails."}
          {activeTab === "delivery" && "Set the shipping fee for inside Dhaka and outside Dhaka — checkout calculates totals automatically."}
          {activeTab === "seo" && "Controls how your store title, description, and preview image look on Google and Facebook links."}
          {activeTab === "advanced" && "Optional tools for marketing ads (Meta Pixel, Google Analytics). Leave blank if you don't use them."}
        </span>
      </div>

      {/* 1. MARKETING, PIXELS & ANALYTICS SECTION */}
      {activeTab === "advanced" && (
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border-warm">
          <div>
            <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary flex items-center gap-2">
              <span className="material-symbols-outlined text-bamboo-tan text-[20px]">insights</span>
              <span>Tracking Pixels & Analytics</span>
            </h3>
            <p className="text-xs text-muted-olive mt-0.5">
              Paste your Pixel & Measurement IDs here. Enable or disable with the toggle switch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Meta (Facebook) Pixel */}
          {(() => {
            const isMetaOn = settings.enableMetaPixel !== false;
            return (
              <div className="p-4 rounded-xl border border-border-warm bg-surface-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                      f
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-primary">Meta (Facebook) Pixel</h4>
                      <span className="text-[10px] text-muted-olive">Facebook & Instagram Ads</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                        isMetaOn
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-stone-100 text-stone-600 border border-stone-300"
                      }`}
                    >
                      {isMetaOn ? (settings.metaPixelId ? "● Active" : "● Enabled") : "○ Disabled"}
                    </span>
                    <ToggleSwitch
                      checked={isMetaOn}
                      onChange={(val) =>
                        setCmsData({
                          ...cmsData,
                          siteSettings: {
                            ...settings,
                            enableMetaPixel: val,
                          },
                        })
                      }
                      label="Enable Meta Pixel"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">
                    Meta Pixel ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 123456789012345"
                    value={settings.metaPixelId || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        siteSettings: {
                          ...settings,
                          metaPixelId: e.target.value.trim(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-[10px] text-muted-olive mt-1">
                    Automatically tracks PageView, ViewContent, AddToCart, InitiateCheckout & Purchase events.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Card 2: Google Analytics 4 (GA4) */}
          {(() => {
            const isGaOn = settings.enableGoogleAnalytics !== false;
            return (
              <div className="p-4 rounded-xl border border-border-warm bg-surface-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                      G
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-primary">Google Analytics 4 (GA4)</h4>
                      <span className="text-[10px] text-muted-olive">Measurement & Conversions</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                        isGaOn
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-stone-100 text-stone-600 border border-stone-300"
                      }`}
                    >
                      {isGaOn ? (settings.googleAnalyticsId ? "● Active" : "● Enabled") : "○ Disabled"}
                    </span>
                    <ToggleSwitch
                      checked={isGaOn}
                      onChange={(val) =>
                        setCmsData({
                          ...cmsData,
                          siteSettings: {
                            ...settings,
                            enableGoogleAnalytics: val,
                          },
                        })
                      }
                      label="Enable Google Analytics"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">
                    GA4 Measurement ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. G-XXXXXXXXXX"
                    value={settings.googleAnalyticsId || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        siteSettings: {
                          ...settings,
                          googleAnalyticsId: e.target.value.trim(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-[10px] text-muted-olive mt-1">
                    Tracks store visitors, traffic sources, search queries, and purchase revenue in real-time.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Card 3: Google Tag Manager (GTM) */}
          {(() => {
            const isGtmOn = !!settings.enableGoogleTagManager;
            return (
              <div className="p-4 rounded-xl border border-border-warm bg-surface-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                      GTM
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-primary">Google Tag Manager</h4>
                      <span className="text-[10px] text-muted-olive">Custom Container Tags</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                        isGtmOn
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-stone-100 text-stone-600 border border-stone-300"
                      }`}
                    >
                      {isGtmOn ? (settings.googleTagManagerId ? "● Active" : "● Enabled") : "○ Disabled"}
                    </span>
                    <ToggleSwitch
                      checked={isGtmOn}
                      onChange={(val) =>
                        setCmsData({
                          ...cmsData,
                          siteSettings: {
                            ...settings,
                            enableGoogleTagManager: val,
                          },
                        })
                      }
                      label="Enable Google Tag Manager"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">
                    GTM Container ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. GTM-XXXXXXX"
                    value={settings.googleTagManagerId || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        siteSettings: {
                          ...settings,
                          googleTagManagerId: e.target.value.trim(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-[10px] text-muted-olive mt-1">
                    For custom advanced marketing tags and triggers.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Card 4: TikTok Pixel */}
          {(() => {
            const isTiktokOn = !!settings.enableTiktokPixel;
            return (
              <div className="p-4 rounded-xl border border-border-warm bg-surface-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                      TT
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-primary">TikTok Pixel</h4>
                      <span className="text-[10px] text-muted-olive">TikTok Ads & Video Ads</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                        isTiktokOn
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-stone-100 text-stone-600 border border-stone-300"
                      }`}
                    >
                      {isTiktokOn ? (settings.tiktokPixelId ? "● Active" : "● Enabled") : "○ Disabled"}
                    </span>
                    <ToggleSwitch
                      checked={isTiktokOn}
                      onChange={(val) =>
                        setCmsData({
                          ...cmsData,
                          siteSettings: {
                            ...settings,
                            enableTiktokPixel: val,
                          },
                        })
                      }
                      label="Enable TikTok Pixel"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary mb-1">
                    TikTok Pixel ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CXXXXXXXXXXXXXXX"
                    value={settings.tiktokPixelId || ""}
                    onChange={(e) =>
                      setCmsData({
                        ...cmsData,
                        siteSettings: {
                          ...settings,
                          tiktokPixelId: e.target.value.trim(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-[10px] text-muted-olive mt-1">
                    Tracks conversions from TikTok video campaigns.
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
      )}

      {/* 2. STORE BRANDING & CONTACT INFO */}
      {activeTab === "contact" && (
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary flex items-center gap-2 pb-2 border-b border-border-warm">
          <span className="material-symbols-outlined text-bamboo-tan text-[20px]">storefront</span>
          <span>Branding & Contact Channels</span>
        </h3>

        <div>
          <label className="block text-xs font-bold text-primary mb-1">Store Name</label>
          <input
            type="text"
            value={settings.siteName.en}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: {
                  ...settings,
                  siteName: { en: e.target.value, bn: e.target.value },
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Customer Hotline Phone</label>
            <input
              type="text"
              value={settings.hotline}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, hotline: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-primary mb-1">WhatsApp Order Number</label>
            <input
              type="text"
              placeholder="e.g. 8801640305021"
              value={settings.whatsappNumber}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, whatsappNumber: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Support Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, email: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Sales & Inquiry Email</label>
            <input
              type="email"
              value={settings.salesEmail || settings.email}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, salesEmail: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
            />
          </div>
        </div>

        {/* Physical Office Address (Structured + Full Formatted) */}
        <div className="pt-2 border-t border-border-warm/60 space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-primary">
              Physical Office Address
            </label>
            <span className="text-[10px] text-muted-olive">Organized for Footer, Contact page & SEO</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Street / Road / Area */}
            <div className="sm:col-span-1">
              <label className="block text-[11px] font-semibold text-muted-olive mb-1">
                Street Address / Area
              </label>
              <input
                type="text"
                placeholder="e.g. 40 Feet Road, Bosila"
                value={settings.streetAddress || ""}
                onChange={(e) => {
                  const newStreet = e.target.value;
                  const newCity = settings.city || "Dhaka";
                  const newCountry = settings.country || "Bangladesh";
                  const autoFull = [newStreet, newCity, newCountry].filter(Boolean).join(", ");
                  setCmsData({
                    ...cmsData,
                    siteSettings: {
                      ...settings,
                      streetAddress: newStreet,
                      address: { en: autoFull, bn: autoFull },
                    },
                  });
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>

            {/* City / District */}
            <div>
              <label className="block text-[11px] font-semibold text-muted-olive mb-1">
                City / District
              </label>
              <input
                type="text"
                placeholder="e.g. Dhaka"
                value={settings.city || ""}
                onChange={(e) => {
                  const newCity = e.target.value;
                  const newStreet = settings.streetAddress || "";
                  const newCountry = settings.country || "Bangladesh";
                  const autoFull = [newStreet, newCity, newCountry].filter(Boolean).join(", ");
                  setCmsData({
                    ...cmsData,
                    siteSettings: {
                      ...settings,
                      city: newCity,
                      address: { en: autoFull, bn: autoFull },
                    },
                  });
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>

            {/* Country */}
            <div>
              <label className="block text-[11px] font-semibold text-muted-olive mb-1">
                Country
              </label>
              <input
                type="text"
                placeholder="e.g. Bangladesh"
                value={settings.country || ""}
                onChange={(e) => {
                  const newCountry = e.target.value;
                  const newStreet = settings.streetAddress || "";
                  const newCity = settings.city || "Dhaka";
                  const autoFull = [newStreet, newCity, newCountry].filter(Boolean).join(", ");
                  setCmsData({
                    ...cmsData,
                    siteSettings: {
                      ...settings,
                      country: newCountry,
                      address: { en: autoFull, bn: autoFull },
                    },
                  });
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
              />
            </div>
          </div>

          {/* Full Formatted Address (Public Display & Invoices) */}
          <div>
            <label className="block text-[11px] font-semibold text-primary mb-1">
              Full Formatted Store Address <span className="text-muted-olive font-normal">(Shown on Contact Page, Invoices & Schema)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh"
              value={settings.address.en}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: {
                    ...settings,
                    address: { en: e.target.value, bn: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-medium"
            />
          </div>
        </div>
      </div>
      )}

      {/* 3. SHIPPING & DELIVERY RATES */}
      {activeTab === "delivery" && (
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary flex items-center gap-2 pb-2 border-b border-border-warm">
          <span className="material-symbols-outlined text-bamboo-tan text-[20px]">local_shipping</span>
          <span>Shipping & Delivery Charges (BDT)</span>
        </h3>

        {/* Standard Delivery Rates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Inside Dhaka Delivery (৳)</label>
            <input
              type="number"
              value={settings.insideDhakaFee}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, insideDhakaFee: Number(e.target.value) },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Outside Dhaka Delivery (৳)</label>
            <input
              type="number"
              value={settings.outsideDhakaFee}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...settings, outsideDhakaFee: Number(e.target.value) },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
            />
          </div>
        </div>

        {/* Free Shipping Promotion Control Card */}
        <div className="p-4 rounded-xl border border-border-warm bg-surface-subtle space-y-3 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">redeem</span>
              </div>
              <div>
                <h4 className="font-bold text-xs text-primary">Free Shipping Offer</h4>
                <p className="text-[10px] text-muted-olive">Automatic free delivery when customer buys X items</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                  settings.enableFreeShipping && settings.freeShippingMinQty > 0
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : "bg-stone-100 text-stone-600 border border-stone-300"
                }`}
              >
                {settings.enableFreeShipping && settings.freeShippingMinQty > 0
                  ? `● Active (${settings.freeShippingMinQty}+ Items)`
                  : "○ Disabled"}
              </span>
              <ToggleSwitch
                checked={!!settings.enableFreeShipping}
                onChange={(val) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: {
                      ...settings,
                      enableFreeShipping: val,
                    },
                  })
                }
                label="Enable Free Shipping"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-primary mb-1">
                Minimum Items for Free Shipping
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 3"
                disabled={!settings.enableFreeShipping}
                value={settings.freeShippingMinQty}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: { ...settings, freeShippingMinQty: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-card text-xs font-bold disabled:opacity-50"
              />
            </div>

            <div className="flex items-center text-[11px] text-muted-olive bg-surface-card p-2.5 rounded-xl border border-border-warm">
              <span>
                💡 <strong>How to pause free shipping:</strong> Simply toggle the switch <strong>OFF</strong> or set minimum items to <strong>0</strong>. Standard delivery fees (৳{settings.insideDhakaFee}/৳{settings.outsideDhakaFee}) will apply to all orders.
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 4. GLOBAL SEO & SOCIAL SHARING PREVIEW */}
      {activeTab === "seo" && (
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
        <div className="border-b border-border-warm pb-3">
          <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">search</span>
            <span>Global SEO & Social Sharing Metadata</span>
          </h3>
          <p className="text-xs text-muted-olive mt-0.5">
            Control your Google search appearance, indexing keywords, and default WhatsApp / Facebook preview cards.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Form Inputs */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-primary">Global Meta Title (Google Search)</label>
                <span className="text-[10px] text-muted-olive">
                  {(settings.seoMetaTitle || `${settings.siteName?.en || "SimpleGrove"} | ${settings.tagline?.en || ""}`).length}/60 chars
                </span>
              </div>
              <input
                type="text"
                value={settings.seoMetaTitle ?? `${settings.siteName?.en || "SimpleGrove"} | ${settings.tagline?.en || ""}`}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: { ...settings, seoMetaTitle: e.target.value },
                  })
                }
                placeholder="e.g. SimpleGrove | Daily Essentials Made Safe & Simple"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold text-primary"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-primary">Global Meta Description</label>
                <span className="text-[10px] text-muted-olive">
                  {(settings.seoMetaDescription || "").length}/160 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={settings.seoMetaDescription ?? "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep."}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: { ...settings, seoMetaDescription: e.target.value },
                  })
                }
                placeholder="Brief summary of your store for Google search results (140-160 characters recommended)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Target Search Keywords (Comma-Separated)
              </label>
              <textarea
                rows={2}
                value={settings.seoKeywords ?? "SimpleGrove, Baby Care Products Bangladesh, Baby Feeding Sets, Thermal Water Bottles Dhaka, Insulated Tumblers, Smart Living Gadgets"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: { ...settings, seoKeywords: e.target.value },
                  })
                }
                placeholder="e.g. Baby Feeding, Thermal Flasks, Eco Friendly Lifestyle, Online Shopping Dhaka"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary font-mono leading-relaxed"
              />
              <p className="text-[10px] text-muted-olive mt-1">
                Separate keywords with commas. Used for search indexing and third-party SEO analyzers.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Default Social Sharing Banner Image (1200x630px)
              </label>
              <input
                type="text"
                value={settings.seoOgImage ?? "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85"}
                onChange={(e) =>
                  setCmsData({
                    ...cmsData,
                    siteSettings: { ...settings, seoOgImage: e.target.value },
                  })
                }
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs text-primary font-mono"
              />
              <p className="text-[10px] text-muted-olive mt-1">
                This image appears when sharing your homepage or non-product links on WhatsApp, Facebook, or Twitter.
              </p>
            </div>
          </div>

          {/* Live Previews */}
          <div className="space-y-4">
            {/* Google Search Snippet Preview */}
            <div className="bg-surface-subtle p-4 rounded-xl border border-border-warm space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <span className="material-symbols-outlined text-[16px] text-blue-600">travel_explore</span>
                <span>Google Search Result Snippet Preview</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg border border-stone-200 shadow-xs space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-stone-600">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 inline-block text-[9px] text-white text-center leading-3 font-bold">S</span>
                  <span>https://simplegrove.com</span>
                </div>
                <h4 className="text-blue-700 text-sm font-medium hover:underline cursor-pointer line-clamp-1">
                  {settings.seoMetaTitle || `${settings.siteName?.en || "SimpleGrove"} | ${settings.tagline?.en || ""}`}
                </h4>
                <p className="text-stone-600 text-xs line-clamp-2 leading-relaxed">
                  {settings.seoMetaDescription || "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep."}
                </p>
              </div>
            </div>

            {/* Social Media Share Preview Card */}
            <div className="bg-surface-subtle p-4 rounded-xl border border-border-warm space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">share</span>
                <span>Social Media Preview (WhatsApp / Facebook / Twitter)</span>
              </div>
              <div className="bg-white rounded-lg border border-stone-200 overflow-hidden shadow-xs">
                <div className="h-32 w-full bg-stone-100 relative overflow-hidden">
                  <img
                    src={settings.seoOgImage || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85"}
                    alt="Social Share Banner"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-0.5 bg-stone-50 border-t border-stone-100">
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider block">simplegrove.com</span>
                  <h5 className="text-xs font-bold text-stone-900 line-clamp-1">
                    {settings.seoMetaTitle || `${settings.siteName?.en || "SimpleGrove"} | ${settings.tagline?.en || ""}`}
                  </h5>
                  <p className="text-[11px] text-stone-600 line-clamp-1">
                    {settings.seoMetaDescription || "Thoughtfully curated baby feeding sets and lifestyle essentials."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 5. DATABASE SYNC & SEEDER */}
      {activeTab === "advanced" && (
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs space-y-3">
        <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-bamboo-tan text-[20px]">database</span>
          <span>Database Synchronization & Catalog Reset</span>
        </h3>
        <p className="text-xs text-muted-olive">
          Populate your database (Supabase / MySQL) with production products, categories, gallery photos, and bilingual CMS configurations.
        </p>

        <button
          type="button"
          onClick={async () => {
            if (
              !confirm(
                "This will insert default products, categories, and CMS configuration into the connected database. Continue?"
              )
            )
              return;
            try {
              const res = await fetch("/api/admin/seed", { method: "POST" });
              const data = await res.json();
              if (data.success) {
                showNotification("success", data.message || "Database seeded successfully!");
              } else {
                showNotification("error", data.message || "Failed to seed database.");
              }
            } catch {
              showNotification("error", "Error contacting database seeder.");
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-forest-deep text-white text-xs font-bold hover:bg-primary transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">database</span>
          <span>Seed Database with Production Catalog</span>
        </button>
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
              ? "You have unsaved changes — click Save Settings to apply them."
              : "All store settings are saved."}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={isSavingCms}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          <span>Save Settings</span>
        </button>
      </div>
    </div>
  );
}
