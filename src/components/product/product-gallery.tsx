"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ProductImage } from "@/types/product";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const activeImage = images[selectedIndex] || images[0];

  return (
    <div className="flex flex-col gap-4">
      {/* Main Large Showcase Image */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden shadow-md group bg-surface-container border border-border-warm/70">
        {activeImage && (
          <Image
            src={activeImage.url}
            alt={activeImage.alt}
            fill
            priority
            className={`object-cover transition-transform duration-500 ${
              isZoomed ? "scale-125 cursor-zoom-out" : "group-hover:scale-105 cursor-zoom-in"
            }`}
            onClick={() => setIsZoomed(!isZoomed)}
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
        )}

        {/* Overlay Zoom Badge */}
        <div className="absolute top-4 left-4 bg-charcoal-deep/70 backdrop-blur-md text-surface-cream px-3 py-1.5 rounded-full flex items-center gap-1.5 font-label-md text-xs pointer-events-none shadow-sm">
          <span className="material-symbols-outlined text-[16px] text-bamboo-tan">
            zoom_in
          </span>
          <span>{isZoomed ? "ক্লিক করে ছোট করুন" : "ক্লিক করে বড় করে দেখুন"}</span>
        </div>

        {/* Artisanal Verified Seal */}
        <div className="absolute top-4 right-4 bg-surface-cream/95 backdrop-blur text-primary px-3 py-1 rounded-full font-label-sm text-xs font-semibold shadow-sm flex items-center gap-1 border border-border-warm">
          <span className="material-symbols-outlined text-[14px] text-success-leaf">
            verified
          </span>
          <span>যশোরের খাঁটি হস্তশিল্প</span>
        </div>

        {/* Video Prompt */}
        <div className="absolute bottom-4 right-4 bg-primary/90 text-on-primary backdrop-blur px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium shadow-md">
          <span className="material-symbols-outlined text-[16px] text-bamboo-tan">
            play_circle
          </span>
          <span>হস্তশিল্প বুননের ভিডিও</span>
        </div>
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {images.map((img, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setIsZoomed(false);
                }}
                className={`relative aspect-square rounded-xl overflow-hidden p-0.5 transition-all ${
                  isSelected
                    ? "ring-2 ring-primary shadow-sm bg-primary"
                    : "opacity-75 hover:opacity-100 bg-surface-container"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover rounded-lg"
                  sizes="120px"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Craft Origin Micro-strip */}
      <div className="bg-surface-subtle p-4 rounded-xl flex items-center justify-between gap-4 border border-border-warm/60">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[26px] text-wood-brown">
            forest
          </span>
          <div>
            <p className="font-label-lg text-sm text-on-surface font-semibold">
              পরিবেশবান্ধব ও শূন্য কার্বন ফুটপ্রিন্ট
            </p>
            <p className="font-body-sm text-xs text-muted-olive">
              প্রাকৃতিক তল্লা বাঁশ সংগ্রহ থেকে চূড়ান্ত কারুকাজ—সবটাই শতভাগ স্থানীয় ও কেমিক্যালমুক্ত।
            </p>
          </div>
        </div>
        <span className="material-symbols-outlined text-[22px] text-success-leaf shrink-0">
          spa
        </span>
      </div>
    </div>
  );
}
