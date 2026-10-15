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
    bn: "SimpleGrove | Safe, Simple & Premium Daily Lifestyle Essentials",
    en: "SimpleGrove | Safe, Simple & Premium Daily Lifestyle Essentials",
  },
  "/shop": {
    bn: "Shop Catalog | All Products - SimpleGrove",
    en: "Shop Catalog | All Products - SimpleGrove",
  },
  "/cart": {
    bn: "Shopping Cart - SimpleGrove",
    en: "Shopping Cart - SimpleGrove",
  },
  "/checkout": {
    bn: "Secure Checkout - SimpleGrove",
    en: "Secure Checkout - SimpleGrove",
  },
  "/contact": {
    bn: "Contact & Customer Support - SimpleGrove",
    en: "Contact & Customer Support - SimpleGrove",
  },
  "/return-and-refund": {
    bn: "Return & Refund Policy - SimpleGrove",
    en: "Return & Refund Policy - SimpleGrove",
  },
  "/return-refund-policy": {
    bn: "Return & Refund Policy - SimpleGrove",
    en: "Return & Refund Policy - SimpleGrove",
  },
  "/delivery-and-payment": {
    bn: "Delivery & Payment Policy - SimpleGrove",
    en: "Delivery & Payment Policy - SimpleGrove",
  },
  "/delivery-payment": {
    bn: "Delivery & Payment Policy - SimpleGrove",
    en: "Delivery & Payment Policy - SimpleGrove",
  },
  "/privacy-policy": {
    bn: "Privacy Policy - SimpleGrove",
    en: "Privacy Policy - SimpleGrove",
  },
  "/terms-and-conditions": {
    bn: "Terms & Conditions - SimpleGrove",
    en: "Terms & Conditions - SimpleGrove",
  },
  "/terms": {
    bn: "Terms & Conditions - SimpleGrove",
    en: "Terms & Conditions - SimpleGrove",
  },
  "/wishlist": {
    bn: "My Wishlist - SimpleGrove",
    en: "My Wishlist - SimpleGrove",
  },
  "/favorites": {
    bn: "My Wishlist - SimpleGrove",
    en: "My Wishlist - SimpleGrove",
  },
  "/recently-viewed": {
    bn: "Recently Viewed Items - SimpleGrove",
    en: "Recently Viewed Items - SimpleGrove",
  },
  "/history": {
    bn: "Recently Viewed Items - SimpleGrove",
    en: "Recently Viewed Items - SimpleGrove",
  },
  "/account": {
    bn: "My Account & Orders - SimpleGrove",
    en: "My Account & Orders - SimpleGrove",
  },
  "/search": {
    bn: "Search Products - SimpleGrove",
    en: "Search Products - SimpleGrove",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const pathname = usePathname();

  // Load persisted language from localStorage on client mount (defaulting to en)
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language | null;
      if (savedLang === "en") {
        setLanguageState("en");
      } else {
        setLanguageState("en");
        localStorage.setItem(LANGUAGE_STORAGE_KEY, "en");
      }
      document.documentElement.lang = "en";
    } catch {
      // ignore storage errors
    }
  }, []);

  // Synchronize dynamic tab document.title and html lang tag
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = "en";
      if (pathname && ROUTE_TITLES[pathname]) {
        document.title = ROUTE_TITLES[pathname].en;
      }
    }
  }, [language, pathname]);

  const setLanguage = (lang: Language) => {
    setLanguageState("en");
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, "en");
      document.documentElement.lang = "en";
      if (pathname && ROUTE_TITLES[pathname]) {
        document.title = ROUTE_TITLES[pathname].en;
      }
    } catch {
      // ignore storage errors
    }
  };

  const toggleLanguage = () => {
    setLanguage("en");
  };

  const t = (bn: string, en: string) => {
    return en;
  };

  return (
    <LanguageContext.Provider
      value={{
        language: "en",
        setLanguage,
        toggleLanguage,
        isBn: false,
        isEn: true,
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
