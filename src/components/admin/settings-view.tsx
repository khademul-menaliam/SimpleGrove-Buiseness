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
  const [isSavingCms, setIsSavingCms] = useState(false);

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
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">settings</span>
            <span>Store & Marketing Settings</span>
          </h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Manage contact channels, tracking pixels (Meta & Google), and store shipping rates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={isSavingCms}
          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {isSavingCms ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          <span>Save Changes</span>
        </button>
      </div>

      {/* 1. MARKETING, PIXELS & ANALYTICS SECTION */}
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

      {/* 2. STORE BRANDING & CONTACT INFO */}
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

      {/* 3. SHIPPING & DELIVERY RATES */}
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

      {/* 4. DATABASE SYNC & SEEDER */}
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
    </div>
  );
}
