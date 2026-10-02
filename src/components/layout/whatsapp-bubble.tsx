"use client";

import React, { useState, useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { useIsMounted } from "@/lib/hooks/use-is-mounted";

export function WhatsAppBubble() {
  const isMounted = useIsMounted();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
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
    };
  }, []);

  if (!isMounted) return null;

  return (
    <aside
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end group select-none"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      aria-label="সরাসরি গ্রাহক সহায়তা"
    >
      {/* Expanded Interactive Card */}
      <div
        className={`mb-3 w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-md shadow-2xl border border-border-warm/80 p-4 transition-all duration-300 origin-bottom-right ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-4 pointer-events-none"
        }`}
      >
        {/* Card Header */}
        <div className="flex items-start justify-between pb-3 mb-3 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 rounded-full bg-success-leaf/10 flex items-center justify-center text-success-leaf">
              <span className="material-symbols-outlined text-[22px]">
                support_agent
              </span>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div>
              <h3 className="font-headline-sm text-sm font-bold text-neutral-900 leading-tight">
                সরাসরি সহায়তা ও অর্ডার
              </h3>
              <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                অনলাইনে সক্রিয় আছেন
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
            aria-label="বন্ধ করুন"
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="text-xs text-neutral-600 mb-3 leading-relaxed">
          যেকোনো প্রশ্ন, পণ্য কাস্টমাইজেশন বা সরাসরি অর্ডারের জন্য আমাদের সাথে যোগাযোগ করুন:
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {/* WhatsApp Direct Chat */}
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] font-semibold text-xs transition-colors group/btn"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-[#25D366]">
                chat
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900">
                  হোয়াটসঅ্যাপে চ্যাট করুন
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  তাৎক্ষণিক উত্তর পাবেন
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[16px] text-neutral-400 group-hover/btn:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </a>

          {/* Hotline Call */}
          <a
            href={`tel:${siteConfig.hotline}`}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary font-semibold text-xs transition-colors group/btn"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-primary">
                call
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900">
                  হটলাইনে সরাসরি কল
                </p>
                <p className="text-[10px] text-neutral-500 font-normal">
                  {siteConfig.hotlineDisplay}
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[16px] text-neutral-400 group-hover/btn:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </a>
        </div>
      </div>

      {/* Floating Action Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="কাস্টমার সাপোর্ট ও হোয়াটসঅ্যাপ বাটন"
        aria-expanded={isOpen}
        className="relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-primary to-success-leaf text-on-primary shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-bamboo-tan/40"
      >
        {/* Subtle Pulse Ring */}
        <span className="absolute -inset-1 rounded-full bg-success-leaf/30 animate-ping pointer-events-none" />

        {/* Icon Animation */}
        <div className="relative z-10 flex items-center justify-center">
          <span
            className={`material-symbols-outlined text-[26px] sm:text-[28px] transition-transform duration-300 ${
              isOpen ? "rotate-90 scale-90" : "scale-100"
            }`}
          >
            {isOpen ? "close" : "support_agent"}
          </span>
        </div>

        {/* Active Status Badge */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
      </button>
    </aside>
  );
}
