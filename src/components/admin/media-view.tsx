"use client";

import React, { useState } from "react";
import { useAdmin } from "./admin-context";

export function MediaView() {
  const { showNotification, uploadImage } = useAdmin();
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    const result = await uploadImage(file, "simplegrove/cms");
    if (result.success && result.url) {
      setUploadedImageUrl(result.url);
    }
    setIsUploadingImage(false);
  };

  return (
    <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-6">
      <div>
        <h2 className="font-headline-sm text-lg font-bold text-primary">Cloudinary Media Library</h2>
        <p className="text-xs text-muted-olive mt-0.5">
          Upload images directly to high-speed CDN and copy permanent image URLs for banners, products, or CMS.
        </p>
      </div>

      <div className="p-8 border-2 border-dashed border-border-warm rounded-2xl text-center bg-surface-subtle hover:bg-surface-warm/50 transition-colors">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
          <span className="material-symbols-outlined text-[32px]">cloud_upload</span>
        </div>
        <h3 className="font-bold text-primary text-sm mb-1">Upload image to Cloudinary CDN</h3>
        <p className="text-xs text-muted-olive mb-4">JPG, PNG, WEBP supported (Max 10MB)</p>

        <label className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow hover:bg-forest-deep transition-all cursor-pointer inline-flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
          <span>Select & Upload Image</span>
          <input
            type="file"
            accept="image/*"
            disabled={isUploadingImage}
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>

        {isUploadingImage && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-primary">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span>Uploading to Cloudinary...</span>
          </div>
        )}

        {uploadedImageUrl && (
          <div className="mt-6 p-4 rounded-xl bg-surface-card border border-border-warm max-w-lg mx-auto text-left space-y-3 shadow-xs">
            <p className="text-xs font-bold text-success-leaf flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>Upload Successful!</span>
            </p>
            <div className="aspect-video relative rounded-lg overflow-hidden border border-border-warm bg-surface-subtle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={uploadedImageUrl} alt="Uploaded" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={uploadedImageUrl}
                className="flex-1 px-3 py-1.5 rounded-lg border border-border-warm bg-surface-subtle text-xs font-mono truncate"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(uploadedImageUrl);
                  showNotification("success", "Image URL copied to clipboard!");
                }}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold cursor-pointer hover:bg-forest-deep transition-colors shrink-0"
              >
                Copy URL
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
