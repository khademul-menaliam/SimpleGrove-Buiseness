import React from "react";
import { siteConfig } from "@/config/site";

export function WhatsAppBubble() {
  return (
    <aside className="fixed bottom-6 right-6 z-50">
      <a
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-success-leaf text-on-primary shadow-xl hover:bg-primary-container hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group"
        href={siteConfig.whatsappUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="material-symbols-outlined text-[24px] text-on-primary">
          support_agent
        </span>
        <span className="font-label-md text-xs sm:text-sm font-semibold tracking-wide pr-1">
          অর্ডার করতে কল বা হোয়াটসঅ্যাপ করুন {siteConfig.hotlineDisplay}
        </span>
      </a>
    </aside>
  );
}
