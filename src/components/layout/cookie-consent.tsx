"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Check existing consent choice in localStorage or cookies
    const localConsent = localStorage.getItem("sg_cookie_consent");
    const hasCookieConsent = document.cookie.split("; ").some((c) => c.startsWith("sg_cookie_consent="));

    if (!localConsent && !hasCookieConsent) {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveConsent = (type: "accepted" | "essential_only") => {
    setIsClosing(true);
    setTimeout(() => {
      // 1. Save in localStorage (persists indefinitely on device)
      localStorage.setItem("sg_cookie_consent", type);

      // 2. Set browser cookie for 365 days (1 year)
      const oneYearInSeconds = 365 * 24 * 60 * 60;
      document.cookie = `sg_cookie_consent=${type}; max-age=${oneYearInSeconds}; path=/; SameSite=Lax`;

      setShowBanner(false);
      window.dispatchEvent(new CustomEvent("cookie-consent-updated", { detail: { consent: type } }));
    }, 200);
  };

  const handleAccept = () => {
    saveConsent("accepted");
  };

  const handleDecline = () => {
    saveConsent("essential_only");
  };

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie and Privacy Consent"
      className={`fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-45 max-w-[360px] w-[calc(100%-32px)] transition-all duration-300 transform ${
        isClosing ? "opacity-0 translate-y-3 scale-95" : "opacity-100 translate-y-0 scale-100"
      }`}
    >
      <div className="bg-white/95 backdrop-blur-md border border-gray-200/90 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.15)] p-4 text-gray-800">
        {/* Header row with icon, title, and close button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-primary shrink-0">
              <Cookie className="w-4 h-4 text-primary" />
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-gray-900">
              Cookies & Privacy
            </h4>
          </div>

          <button
            type="button"
            onClick={handleDecline}
            aria-label="Dismiss cookie notice"
            className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Compact message */}
        <p className="mt-2 text-xs text-gray-600 leading-relaxed">
          We use cookies to improve your browsing experience and secure checkout. Learn more in our{" "}
          <Link
            href="/privacy-policy"
            className="text-primary font-semibold hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>

        {/* Buttons: Necessary Only on Left, Accept All on Right */}
        <div className="mt-3.5 flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleDecline}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all cursor-pointer"
          >
            Necessary Only
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-primary hover:bg-primary-hover active:scale-95 shadow-2xs transition-all cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
