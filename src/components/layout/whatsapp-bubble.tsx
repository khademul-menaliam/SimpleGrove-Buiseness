"use client";

import React, { useState, useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";
import { useLanguage } from "@/context/language-context";

export function WhatsAppBubble() {
  const isMounted = useIsMounted();
  const { isEn } = useLanguage();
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
    // 350ms buffer prevents abrupt disappearance when cursor moves between button and popup card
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
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end pointer-events-none select-none"
      aria-label={isEn ? "Customer Support" : "সরাসরি গ্রাহক সহায়তা"}
    >
      {/* Expanded Interactive Card Container - Clean Light Background */}
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`w-72 sm:w-80 rounded-2xl bg-white text-neutral-900 shadow-[0_12px_40px_rgba(0,0,0,0.18)] border border-border-warm p-4 transition-all duration-300 origin-bottom-right mb-3 ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-4 pointer-events-none"
        }`}
      >
        {/* Card Header */}
        <div className="flex items-start justify-between pb-3 mb-3 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 rounded-full bg-[#25D366]/15 flex items-center justify-center text-[#128C7E] shrink-0 border border-[#25D366]/30">
              <span className="material-symbols-outlined text-[22px]">
                support_agent
              </span>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div>
              <h3 className="font-headline-sm text-sm font-bold text-neutral-900 leading-tight">
                {isEn ? "Direct Support & Order" : "সরাসরি সহায়তা ও অর্ডার"}
              </h3>
              <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {isEn ? "Online & Active" : "অনলাইনে সক্রিয় আছেন"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
            aria-label={isEn ? "Close" : "বন্ধ করুন"}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors cursor-pointer hover:bg-neutral-100"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="text-xs text-neutral-600 mb-3 leading-relaxed">
          {isEn
            ? "For any inquiries, product questions, or direct orders, reach out to us:"
            : "যেকোনো প্রশ্ন, পণ্য কাস্টমাইজেশন বা সরাসরি অর্ডারের জন্য আমাদের সাথে যোগাযোগ করুন:"}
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
              <span className="material-symbols-outlined text-[20px] text-[#25D366]">
                chat
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 group-hover/btn:text-[#128C7E] transition-colors">
                  {isEn ? "Chat on WhatsApp" : "হোয়াটসঅ্যাপে চ্যাট করুন"}
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  {isEn ? "Instant response" : "তাৎক্ষণিক উত্তর পাবেন"}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[16px] text-neutral-400 group-hover/btn:text-[#128C7E] group-hover/btn:translate-x-0.5 transition-all">
              arrow_forward
            </span>
          </a>

          {/* Hotline Call */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/25 hover:border-[#25D366]/40 font-semibold text-xs transition-all duration-200 group/btn"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px] text-[#25D366]">
                call
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 group-hover/btn:text-[#128C7E] transition-colors">
                  {isEn ? "Direct Hotline Call" : "হটলাইনে সরাসরি কল"}
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  {isEn ? siteConfig.hotline : siteConfig.hotlineDisplay}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[16px] text-neutral-400 group-hover/btn:text-[#128C7E] group-hover/btn:translate-x-0.5 transition-all">
              arrow_forward
            </span>
          </a>
        </div>
      </div>

      {/* Floating Action Trigger Button */}
      <button
        type="button"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isEn ? "Customer Support and WhatsApp" : "কাস্টমার সাপোর্ট ও হোয়াটসঅ্যাপ বাটন"}
        aria-expanded={isOpen}
        className="pointer-events-auto relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_12px_30px_rgba(37,211,102,0.6)] hover:scale-108 active:scale-95 transition-all duration-300 border-2 border-white ring-2 ring-black/10 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40 cursor-pointer"
      >
        {/* Subtle Pulse Ring */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none" />

        {/* Icon Animation */}
        <div className="relative z-10 flex items-center justify-center text-white">
          <span
            className={`material-symbols-outlined text-[26px] sm:text-[28px] text-white transition-transform duration-300 ${
              isOpen ? "rotate-90 scale-90" : "scale-100"
            }`}
          >
            {isOpen ? "close" : "chat"}
          </span>
        </div>

        {/* Active Online Status Dot */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white shadow-xs" />
      </button>
    </aside>
  );
}
