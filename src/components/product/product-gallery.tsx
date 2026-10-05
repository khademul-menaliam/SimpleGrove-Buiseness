"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ProductImage } from "@/types/product";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const activeImage = images[selectedIndex] || images[0];

  return (
    <div className="flex flex-col gap-2.5 max-w-[420px] mx-auto lg:mx-0 w-full">
      {/* Main Showcase Image (Compact & Clean) */}
      <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-surface-subtle border border-border-warm/80 shadow-2xs">
        {activeImage && (
          <Image
            src={activeImage.url}
            alt={activeImage.alt || "Product image"}
            fill
            priority
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 420px"
          />
        )}
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div className="flex items-center justify-center sm:justify-start gap-2 overflow-x-auto py-0.5 [scrollbar-width:none]">
          {images.map((img, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative w-14 h-14 sm:w-15 sm:h-15 rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer border ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/25 shadow-xs"
                    : "border-border-warm hover:border-primary/50 opacity-70 hover:opacity-100 bg-surface-subtle"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || "Thumbnail"}
                  fill
                  className="object-cover"
                  sizes="60px"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

