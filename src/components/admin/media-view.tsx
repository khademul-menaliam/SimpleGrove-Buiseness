"use client";

import React, { useState, useEffect } from "react";
import { useAdmin } from "./admin-context";

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  publicId?: string;
  format?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  uploadedAt: string;
}

export function MediaView() {
  const { showNotification, uploadImage } = useAdmin();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch media assets on mount
  useEffect(() => {
    async function loadAssets() {
      try {
        const res = await fetch("/api/admin/media");
        const data = await res.json();
        if (data.success && Array.isArray(data.assets)) {
          setAssets(data.assets);
        }
      } catch (err) {
        console.error("Failed to load media assets:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadAssets();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadImage(file, "simplegrove/media-library");
      if (result.success && result.url) {
        const newAsset: MediaAsset = {
          id: `media-${Date.now()}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          url: result.url,
          format: file.type.split("/")[1] || "webp",
          sizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
        };

        // Save to media history
        const saveRes = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newAsset),
        });
        const saveData = await saveRes.json();
        if (saveData.success && saveData.assets) {
          setAssets(saveData.assets);
        } else {
          setAssets([newAsset, ...assets]);
        }
      }
    } catch {
      showNotification("error", "Error uploading image to server.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleCopyUrl = (asset: MediaAsset) => {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    showNotification("success", "Image URL copied to clipboard!");
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleDeleteAsset = async (asset: MediaAsset) => {
    if (!confirm(`Are you sure you want to permanently delete "${asset.name}"?`)) return;

    try {
      const url = asset.publicId
        ? `/api/admin/media?id=${asset.id}&publicId=${encodeURIComponent(asset.publicId)}`
        : `/api/admin/media?id=${asset.id}`;

      const res = await fetch(url, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setAssets(assets.filter((a) => a.id !== asset.id));
        if (selectedAsset?.id === asset.id) setSelectedAsset(null);
        showNotification("success", "Image removed from library.");
      } else {
        showNotification("error", data.message || "Failed to delete image.");
      }
    } catch {
      showNotification("error", "Error deleting image.");
    }
  };

  const filteredAssets = assets.filter((a) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return a.name.toLowerCase().includes(q) || a.url.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-surface-card p-5 sm:p-6 rounded-2xl border border-border-warm shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-lg font-bold text-primary">Media Asset Library</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-success-leaf/10 text-success-leaf flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success-leaf animate-pulse" />
              Cloudinary CDN Active
            </span>
          </div>
          <p className="text-xs text-muted-olive mt-0.5">
            Manage your store images, copy permanent URLs for CMS & products, or delete unused assets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer shrink-0">
            {isUploading ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
            )}
            <span>{isUploading ? "Uploading..." : "Upload New Image"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={isUploading}
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {/* Upload Dropzone Banner */}
      <div className="p-6 border-2 border-dashed border-border-warm rounded-2xl text-center bg-surface-card hover:bg-surface-warm/40 transition-colors">
        <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2">
          <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
        </div>
        <h3 className="font-bold text-primary text-xs mb-0.5">Drag & Drop or Click to Upload Image</h3>
        <p className="text-[11px] text-muted-olive mb-3">
          Supports JPG, PNG, WEBP, AVIF (Max 10MB) — Automatically optimized via CDN
        </p>

        <label className="px-3.5 py-1.5 rounded-xl bg-surface-subtle border border-border-warm text-primary hover:bg-surface-warm text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">file_open</span>
          <span>Browse Files</span>
          <input
            type="file"
            accept="image/*"
            disabled={isUploading}
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-surface-card p-4 rounded-xl border border-border-warm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search uploaded images by name or URL..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
          />
        </div>

        <div className="text-xs text-muted-olive font-semibold whitespace-nowrap self-end sm:self-center">
          Showing {filteredAssets.length} of {assets.length} Assets
        </div>
      </div>

      {/* Asset Gallery Grid */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-muted-olive">Loading Media Assets...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="bg-surface-card p-12 rounded-2xl border border-border-warm text-center space-y-2">
          <span className="material-symbols-outlined text-[40px] text-muted-olive">photo_library</span>
          <h4 className="font-bold text-primary text-sm">No Images Found</h4>
          <p className="text-xs text-muted-olive">
            {searchQuery ? "Try a different search query." : "Upload your first image to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-surface-card rounded-2xl border border-border-warm overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-surface-subtle overflow-hidden border-b border-border-warm/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Hover Overlay Action Buttons */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                  <button
                    onClick={() => setSelectedAsset(asset)}
                    className="p-2 rounded-xl bg-white/90 text-primary hover:bg-white hover:scale-110 transition-all cursor-pointer shadow"
                    title="Full Preview"
                  >
                    <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                  </button>
                  <button
                    onClick={() => handleCopyUrl(asset)}
                    className="p-2 rounded-xl bg-primary text-on-primary hover:bg-forest-deep hover:scale-110 transition-all cursor-pointer shadow"
                    title="Copy URL"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {copiedId === asset.id ? "check" : "content_copy"}
                    </span>
                  </button>
                  <button
                    onClick={() => handleDeleteAsset(asset)}
                    className="p-2 rounded-xl bg-destructive text-destructive-foreground hover:scale-110 transition-all cursor-pointer shadow"
                    title="Delete Image"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>

                {/* Format Tag */}
                {asset.format && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-mono uppercase font-bold tracking-wider">
                    {asset.format}
                  </span>
                )}
              </div>

              {/* Card Meta & Actions */}
              <div className="p-3.5 space-y-2.5">
                <div>
                  <h4 className="font-bold text-xs text-primary truncate" title={asset.name}>
                    {asset.name}
                  </h4>
                  <p className="text-[10px] text-muted-olive">
                    {new Date(asset.uploadedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-1 border-t border-border-warm/60">
                  <button
                    onClick={() => handleCopyUrl(asset)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      copiedId === asset.id
                        ? "bg-success-leaf text-white"
                        : "bg-surface-subtle hover:bg-surface-warm text-primary border border-border-warm"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {copiedId === asset.id ? "check" : "link"}
                    </span>
                    <span>{copiedId === asset.id ? "Copied!" : "Copy URL"}</span>
                  </button>

                  <button
                    onClick={() => handleDeleteAsset(asset)}
                    className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox / Full-Screen Image Preview Modal */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-card rounded-2xl border border-border-warm max-w-3xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <div className="truncate pr-4">
                <h3 className="font-headline-sm text-base font-bold text-primary truncate">
                  {selectedAsset.name}
                </h3>
                <p className="text-[11px] text-muted-olive font-mono truncate">{selectedAsset.url}</p>
              </div>
              <button
                onClick={() => setSelectedAsset(null)}
                className="text-muted-olive hover:text-primary cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Preview Image Container */}
            <div className="max-h-[60vh] bg-surface-subtle rounded-xl overflow-hidden flex items-center justify-center border border-border-warm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedAsset.url}
                alt={selectedAsset.name}
                className="max-h-[55vh] w-auto object-contain"
              />
            </div>

            {/* Direct Copy URL Bar */}
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={selectedAsset.url}
                className="flex-1 px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-mono truncate"
              />
              <button
                onClick={() => handleCopyUrl(selectedAsset)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">content_copy</span>
                <span>Copy URL</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
