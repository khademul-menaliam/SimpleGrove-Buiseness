"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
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

interface MediaViewProps {
  initialAssets?: MediaAsset[];
}

export function MediaView({ initialAssets = [] }: MediaViewProps) {
  const { showNotification, uploadImage } = useAdmin();
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [isLoading, setIsLoading] = useState(initialAssets.length === 0);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewType, setViewType] = useState<"grid" | "list">("list");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Sync / refresh media assets if needed
  useEffect(() => {
    if (initialAssets.length > 0) return;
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
  }, [initialAssets.length]);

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
        showNotification("success", "Image uploaded and added to Media Library!");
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

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return a.name.toLowerCase().includes(q) || a.url.toLowerCase().includes(q);
    });
  }, [assets, searchQuery]);

  // Reset page to 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, itemsPerPage]);

  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAssets = filteredAssets.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header with Stats & Actions */}
      <div className="bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900">Media Library</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {assets.length} Images
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Upload photos once and reuse them anywhere across your products, banners, and pages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
            {isUploading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
            )}
            <span>{isUploading ? "Uploading..." : "Upload New Image"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={isUploading}
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-surface-card p-4 rounded-xl border border-border-warm shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search images by name or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs focus:outline-hidden focus:ring-1 focus:ring-primary font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-olive hover:text-primary text-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-olive">
            Showing <strong className="text-primary">{filteredAssets.length > 0 ? startIndex + 1 : 0}</strong> to{" "}
            <strong className="text-primary">{Math.min(startIndex + itemsPerPage, filteredAssets.length)}</strong> of{" "}
            <strong className="text-primary">{filteredAssets.length}</strong>
          </span>

          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700"
          >
            <option value={12}>12 / page</option>
            <option value={24}>24 / page</option>
            <option value={48}>48 / page</option>
          </select>

          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewType("list")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                viewType === "list" ? "bg-white text-blue-600 shadow-2xs" : "text-gray-500 hover:text-gray-800"
              }`}
              title="Spreadsheet List View"
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setViewType("grid")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                viewType === "grid" ? "bg-white text-blue-600 shadow-2xs" : "text-gray-500 hover:text-gray-800"
              }`}
              title="Thumbnail Grid View"
            >
              Grid
            </button>
          </div>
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
      ) : viewType === "list" ? (
        <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Image Name</th>
                  <th>Format</th>
                  <th>Uploaded</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAssets.map((asset) => (
                  <tr key={asset.id}>
                    <td className="w-16">
                      <button
                        type="button"
                        onClick={() => setSelectedAsset(asset)}
                        className="relative w-14 h-10 rounded-md overflow-hidden border border-gray-200 bg-gray-50 block cursor-pointer"
                        title="Click to preview"
                      >
                        <Image
                          src={asset.url}
                          alt={asset.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      </button>
                    </td>
                    <td>
                      <p className="font-semibold text-gray-900 truncate max-w-xs" title={asset.name}>
                        {asset.name}
                      </p>
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-mono text-[10px] uppercase font-bold">
                        {asset.format || "IMG"}
                      </span>
                    </td>
                    <td className="text-gray-500 text-[11px] whitespace-nowrap">
                      {new Date(asset.uploadedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(asset)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                            copiedId === asset.id
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-600 border-gray-200"
                          }`}
                        >
                          {copiedId === asset.id ? "Copied!" : "Copy URL"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedAsset(asset)}
                          className="px-2.5 py-1 rounded-md bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-[11px] font-semibold cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(asset)}
                          className="px-2 py-1 rounded-md bg-white hover:bg-rose-50 border border-gray-200 hover:border-rose-200 text-rose-600 text-[11px] font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {paginatedAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-surface-card rounded-2xl border border-border-warm overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-surface-subtle overflow-hidden border-b border-border-warm/60">
                <Image
                  src={asset.url}
                  alt={asset.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 300px"
                />

                {/* Hover Overlay Action Buttons */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAsset(asset)}
                    className="p-2 rounded-xl bg-white/90 text-primary hover:bg-white hover:scale-110 transition-all cursor-pointer shadow"
                    title="Full Preview"
                  >
                    <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(asset)}
                    className="p-2 rounded-xl bg-primary text-on-primary hover:bg-forest-deep hover:scale-110 transition-all cursor-pointer shadow"
                    title="Copy URL"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {copiedId === asset.id ? "check" : "content_copy"}
                    </span>
                  </button>
                  <button
                    type="button"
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
                    type="button"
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
                    type="button"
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

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-card p-4 rounded-xl border border-border-warm shadow-2xs">
          <p className="text-xs text-muted-olive">
            Page <strong className="text-primary">{currentPage}</strong> of <strong className="text-primary">{totalPages}</strong>
          </p>

          <div className="flex items-center gap-1.5 self-center sm:self-auto">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="px-3 py-1.5 rounded-lg border border-border-warm bg-surface-subtle hover:bg-surface-warm text-xs font-semibold text-primary disabled:opacity-30 cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              <span>Prev</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
              .map((page, idx, arr) => {
                const prevPage = arr[idx - 1];
                const showEllipsis = prevPage && page - prevPage > 1;

                return (
                  <React.Fragment key={page}>
                    {showEllipsis && <span className="px-1 text-xs text-muted-olive">...</span>}
                    <button
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        currentPage === page
                          ? "bg-primary text-on-primary shadow-xs"
                          : "border border-border-warm bg-surface-subtle hover:bg-surface-warm text-primary"
                      }`}
                    >
                      {page}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="px-3 py-1.5 rounded-lg border border-border-warm bg-surface-subtle hover:bg-surface-warm text-xs font-semibold text-primary disabled:opacity-30 cursor-pointer flex items-center gap-1"
            >
              <span>Next</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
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
                type="button"
                onClick={() => setSelectedAsset(null)}
                className="text-muted-olive hover:text-primary cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Preview Image Container */}
            <div className="relative max-h-[60vh] h-[400px] w-full bg-surface-subtle rounded-xl overflow-hidden flex items-center justify-center border border-border-warm">
              <Image
                src={selectedAsset.url}
                alt={selectedAsset.name}
                fill
                className="object-contain"
                sizes="(max-width: 1200px) 100vw, 800px"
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
                type="button"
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
