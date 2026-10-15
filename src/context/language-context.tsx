"use client";

import React, { createContext, useContext, useEffect } from "react";

export type Language = "en";

interface LanguageContextType {
  language: "en";
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isBn: false;
  isEn: true;
  t: (bn: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  isBn: false,
  isEn: true,
  t: (_bn: string, en: string) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = "en";
    }
  }, []);

  const setLanguage = (_lang: Language) => {};
  const toggleLanguage = () => {};
  const t = (_bn: string, en: string) => en;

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

