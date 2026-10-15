"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export type Language = "bn" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isBn: boolean;
  isEn: boolean;
  t: (bn: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = "simplegrove_language";

const ROUTE_TITLES: Record<string, { bn: string; en: string }> = {
  "/": {
    bn: "SimpleGrove | নিরাপদ, সহজ ও প্রিমিয়াম দৈনন্দিন প্রয়োজনীয় লাইফস্টাইল প্রডাক্টস",
    en: "SimpleGrove | Safe, Simple & Premium Daily Lifestyle Essentials",
  },
  "/shop": {
    bn: "শপ ক্যাটালগ | সকল পণ্য সংকলন - SimpleGrove",
    en: "Shop Catalog | All Products - SimpleGrove",
  },
  "/cart": {
    bn: "শপিং কার্ট - SimpleGrove",
    en: "Shopping Cart - SimpleGrove",
  },
  "/checkout": {
    bn: "নিরাপদ চেকআউট - SimpleGrove",
    en: "Secure Checkout - SimpleGrove",
  },
  "/contact": {
    bn: "যোগাযোগ ও কাস্টমার সাপোর্ট - SimpleGrove",
    en: "Contact & Customer Support - SimpleGrove",
  },
  "/return-and-refund": {
    bn: "রিটার্ন ও রিফান্ড পলিসি - SimpleGrove",
    en: "Return & Refund Policy - SimpleGrove",
  },
  "/return-refund-policy": {
    bn: "রিটার্ন ও রিফান্ড পলিসি - SimpleGrove",
    en: "Return & Refund Policy - SimpleGrove",
  },
  "/delivery-and-payment": {
    bn: "ডেলিভারি ও পেমেন্ট পলিসি - SimpleGrove",
    en: "Delivery & Payment Policy - SimpleGrove",
  },
  "/delivery-payment": {
    bn: "ডেলিভারি ও পেমেন্ট পলিসি - SimpleGrove",
    en: "Delivery & Payment Policy - SimpleGrove",
  },
  "/privacy-policy": {
    bn: "গোপনীয়তা নীতি (Privacy Policy) - SimpleGrove",
    en: "Privacy Policy - SimpleGrove",
  },
  "/terms-and-conditions": {
    bn: "ব্যবহারের নিয়মাবলী (Terms & Conditions) - SimpleGrove",
    en: "Terms & Conditions - SimpleGrove",
  },
  "/terms": {
    bn: "ব্যবহারের নিয়মাবলী (Terms & Conditions) - SimpleGrove",
    en: "Terms & Conditions - SimpleGrove",
  },
  "/wishlist": {
    bn: "আমার প্রিয় তালিকা (উইশলিস্ট) - SimpleGrove",
    en: "My Wishlist - SimpleGrove",
  },
  "/favorites": {
    bn: "আমার প্রিয় তালিকা (উইশলিস্ট) - SimpleGrove",
    en: "My Wishlist - SimpleGrove",
  },
  "/recently-viewed": {
    bn: "সম্প্রতি দেখা পণ্য - SimpleGrove",
    en: "Recently Viewed Items - SimpleGrove",
  },
  "/history": {
    bn: "সম্প্রতি দেখা পণ্য - SimpleGrove",
    en: "Recently Viewed Items - SimpleGrove",
  },
  "/account": {
    bn: "আমার অ্যাকাউন্ট ও ড্যাশবোর্ড - SimpleGrove",
    en: "My Account & Orders - SimpleGrove",
  },
  "/search": {
    bn: "পণ্য অনুসন্ধান - SimpleGrove",
    en: "Search Products - SimpleGrove",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("bn");
  const pathname = usePathname();

  // Load persisted language from localStorage on client mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language | null;
      if (savedLang === "bn" || savedLang === "en") {
        setLanguageState(savedLang);
        document.documentElement.lang = savedLang;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Synchronize dynamic tab document.title and html lang tag
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      if (pathname && ROUTE_TITLES[pathname]) {
        document.title = language === "en" ? ROUTE_TITLES[pathname].en : ROUTE_TITLES[pathname].bn;
      }
    }
  }, [language, pathname]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      if (pathname && ROUTE_TITLES[pathname]) {
        document.title = lang === "en" ? ROUTE_TITLES[pathname].en : ROUTE_TITLES[pathname].bn;
      }
    } catch {
      // ignore storage errors
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "bn" ? "en" : "bn");
  };

  const t = (bn: string, en: string) => {
    return language === "en" ? en : bn;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isBn: language === "bn",
        isEn: language === "en",
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
