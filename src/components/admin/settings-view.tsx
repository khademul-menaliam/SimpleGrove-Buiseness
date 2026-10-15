"use client";

import React, { useState } from "react";
import { FullCmsData } from "@/types/cms";
import { useAdmin } from "./admin-context";

interface SettingsViewProps {
  initialCms: FullCmsData;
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
        showNotification("success", "Site settings saved successfully!");
      } else {
        showNotification("error", data.error || "Failed to save settings.");
      }
    } catch {
      showNotification("error", "Network error while saving settings.");
    } finally {
      setIsSavingCms(false);
    }
  };

  return (
    <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-warm pb-4">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Store & Contact Settings</h2>
          <p className="text-xs text-muted-olive">Configure store branding, hotlines, shipping rates, and pixels.</p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={isSavingCms}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isSavingCms ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="material-symbols-outlined text-[16px]">save</span>
          )}
          <span>Save Settings</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Store Name (English)</label>
          <input
            type="text"
            value={cmsData.siteSettings.siteName.en}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: {
                  ...cmsData.siteSettings,
                  siteName: { ...cmsData.siteSettings.siteName, en: e.target.value },
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Store Name (বাংলা - Bengali)</label>
          <input
            type="text"
            value={cmsData.siteSettings.siteName.bn}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: {
                  ...cmsData.siteSettings,
                  siteName: { ...cmsData.siteSettings.siteName, bn: e.target.value },
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Customer Hotline Phone</label>
          <input
            type="text"
            value={cmsData.siteSettings.hotline}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: { ...cmsData.siteSettings, hotline: e.target.value },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">WhatsApp Number (e.g. 8801640305021)</label>
          <input
            type="text"
            value={cmsData.siteSettings.whatsappNumber}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: { ...cmsData.siteSettings, whatsappNumber: e.target.value },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Customer Support Email</label>
          <input
            type="email"
            value={cmsData.siteSettings.email}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: { ...cmsData.siteSettings, email: e.target.value },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Meta Pixel ID (Optional Analytics)</label>
          <input
            type="text"
            placeholder="e.g. 123456789012345"
            value={cmsData.siteSettings.metaPixelId || ""}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: { ...cmsData.siteSettings, metaPixelId: e.target.value },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Physical Office Address (EN)</label>
          <input
            type="text"
            value={cmsData.siteSettings.address.en}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: {
                  ...cmsData.siteSettings,
                  address: { ...cmsData.siteSettings.address, en: e.target.value },
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-primary mb-1">Physical Office Address (BN)</label>
          <input
            type="text"
            value={cmsData.siteSettings.address.bn}
            onChange={(e) =>
              setCmsData({
                ...cmsData,
                siteSettings: {
                  ...cmsData.siteSettings,
                  address: { ...cmsData.siteSettings.address, bn: e.target.value },
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bangla"
          />
        </div>
      </div>

      {/* Shipping & Delivery Charges */}
      <div className="pt-4 border-t border-border-warm">
        <h3 className="font-headline-sm text-sm font-bold text-primary mb-3">
          Shipping & Delivery Charges (BDT)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Inside Dhaka Fee (৳)</label>
            <input
              type="number"
              value={cmsData.siteSettings.insideDhakaFee}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...cmsData.siteSettings, insideDhakaFee: Number(e.target.value) },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Outside Dhaka Fee (৳)</label>
            <input
              type="number"
              value={cmsData.siteSettings.outsideDhakaFee}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...cmsData.siteSettings, outsideDhakaFee: Number(e.target.value) },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-primary mb-1">Free Shipping Min Qty</label>
            <input
              type="number"
              value={cmsData.siteSettings.freeShippingMinQty}
              onChange={(e) =>
                setCmsData({
                  ...cmsData,
                  siteSettings: { ...cmsData.siteSettings, freeShippingMinQty: Number(e.target.value) },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-bold"
            />
          </div>
        </div>
      </div>

      {/* Database Management & Seeder */}
      <div className="pt-4 border-t border-border-warm">
        <h3 className="font-headline-sm text-sm font-bold text-primary mb-1">
          Database Synchronization & Seeder
        </h3>
        <p className="text-xs text-muted-olive mb-4">
          Populate your database (Supabase / MySQL) with real default products, categories, product images, and bilingual CMS data.
        </p>

        <button
          type="button"
          onClick={async () => {
            if (!confirm("This will insert default products, categories, and CMS configuration into the connected database. Continue?")) return;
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
          className="px-4 py-2.5 rounded-xl bg-forest-deep text-on-primary text-xs font-bold hover:bg-primary transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">database</span>
          <span>Seed Database with Production Catalog</span>
        </button>
      </div>
    </div>
  );
}
