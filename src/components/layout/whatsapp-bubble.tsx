"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { MessageCircle, X, ArrowRight, PhoneCall, Headphones } from "lucide-react";

function WhatsAppIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
    </svg>
  );
}

export function WhatsAppBubble() {
  const isMounted = useIsMounted();
  const pathname = usePathname();
  const isProductDetail = pathname?.startsWith("/products/") ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 350);
  };

  // Close on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isMounted) return null;

  return (
    <aside
      ref={containerRef}
      className={`fixed right-5 z-50 flex flex-col items-end pointer-events-none select-none ${
        isProductDetail ? "bottom-20 sm:bottom-5" : "bottom-5"
      }`}
      aria-label="Customer Support"
    >
      {/* Expanded Interactive Card Container */}
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`w-72 sm:w-80 rounded-2xl bg-white text-neutral-900 shadow-[0_12px_40px_rgba(0,0,0,0.18)] border border-gray-200 p-4 transition-all duration-300 origin-bottom-right mb-3 ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-4 pointer-events-none"
        }`}
      >
        {/* Card Header */}
        <div className="flex items-start justify-between pb-3 mb-3 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 rounded-full bg-[#25D366]/15 flex items-center justify-center text-[#128C7E] shrink-0 border border-[#25D366]/30">
              <Headphones className="w-5 h-5 text-[#128C7E]" />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900 leading-tight">
                Direct Support & Order
              </h3>
              <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online & Active
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
            aria-label="Close"
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors cursor-pointer hover:bg-neutral-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-neutral-600 mb-3 leading-relaxed">
          For any inquiries, product questions, or direct orders, reach out to us:
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {/* WhatsApp Direct Chat */}
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/25 hover:border-[#25D366]/40 font-semibold text-xs transition-all duration-200 group/btn"
          >
            <div className="flex items-center gap-2.5">
              <WhatsAppIcon className="w-5 h-5 text-[#25D366]" />
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 group-hover/btn:text-[#128C7E] transition-colors">
                  Chat on WhatsApp
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  Instant response
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover/btn:text-[#128C7E] group-hover/btn:translate-x-0.5 transition-all" />
          </a>

          {/* Hotline Call */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/25 hover:border-[#25D366]/40 font-semibold text-xs transition-all duration-200 group/btn"
          >
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-[#25D366]" />
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 group-hover/btn:text-[#128C7E] transition-colors">
                  Direct Hotline Call
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  {siteConfig.hotline}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover/btn:text-[#128C7E] group-hover/btn:translate-x-0.5 transition-all" />
          </a>
        </div>
      </div>

      {/* Floating Action Trigger Button */}
      <button
        type="button"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Customer Support and WhatsApp"
        aria-expanded={isOpen}
        className="pointer-events-auto relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_12px_30px_rgba(37,211,102,0.6)] hover:scale-108 active:scale-95 transition-all duration-300 border-2 border-white ring-2 ring-black/10 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40 cursor-pointer"
      >
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none" />

        <div className="relative z-10 flex items-center justify-center text-white">
          {isOpen ? (
            <X className="w-6 h-6 sm:w-7 sm:h-7" />
          ) : (
            <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
          )}
        </div>

        <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white shadow-xs" />
      </button>
    </aside>
  );
}
