"use client";

import React from "react";
import { X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { AuthCard } from "./auth-card";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalMode, handleAuthSuccess } = useAuth();

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md animate-scale-up">
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-white text-neutral-800 hover:bg-neutral-100 shadow-xl flex items-center justify-center transition-transform hover:scale-105 z-20 cursor-pointer border border-border-warm"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-700" />
        </button>

        <AuthCard defaultMode={authModalMode} onSuccess={handleAuthSuccess || closeAuthModal} />
      </div>
    </div>
  );
}
