"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User } from "@/types/user";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "register";
  openAuthModal: (mode?: "login" | "register", onSuccess?: () => void) => void;
  closeAuthModal: () => void;
  handleAuthSuccess: () => void;
  login: (identifier: string, password: string) => Promise<{ success: boolean; message?: string; user?: User }>;
  register: (data: { name: string; email: string; phone: string; password: string; otpCode?: string }) => Promise<{ success: boolean; message?: string }>;
  sendOtp: (email: string, phone?: string, purpose?: "register" | "login" | "reset_password") => Promise<{ success: boolean; message?: string; simulated?: boolean; cooldownRemaining?: number }>;
  verifyOtp: (email: string, code: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<{ name: string; phone: string; email: string; defaultAddress: string; currentPassword?: string; newPassword?: string }>) => Promise<{ success: boolean; message?: string; remainingAttempts?: number; isLocked?: boolean }>;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "sg_customer_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const [authSuccessCallback, setAuthSuccessCallback] = useState<(() => void) | null>(null);

  const openAuthModal = useCallback((mode: "login" | "register" = "login", onSuccess?: () => void) => {
    setAuthModalMode(mode);
    setAuthSuccessCallback(() => (onSuccess ? onSuccess : null));
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthSuccessCallback(null);
  }, []);

  const handleAuthSuccess = useCallback(() => {
    setIsAuthModalOpen(false);
    if (authSuccessCallback) {
      const cb = authSuccessCallback;
      setAuthSuccessCallback(null);
      cb();
    }
  }, [authSuccessCallback]);

  const setUser = useCallback((newUser: User | null) => {
    setUserState(newUser);
    if (typeof window !== "undefined") {
      if (newUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const stored = typeof window !== "undefined" ? localStorage.getItem(USER_STORAGE_KEY) : null;
      let cachedUser: User | null = null;
      if (stored) {
        try {
          cachedUser = JSON.parse(stored);
          setUserState(cachedUser);
        } catch {
          // ignore
        }
      }

      const res = await fetch("/api/auth/me", {
        headers: cachedUser?.id ? { "x-user-id": cachedUser.id } : {},
      });

      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          return;
        }
      }

      if (!cachedUser) {
        setUserState(null);
      }
    } catch (err) {
      console.warn("Error verifying auth session:", err);
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        closeAuthModal();
        return { success: true, message: data.message, user: data.user };
      }
      return { success: false, message: data.message || "Login failed. Please check your credentials." };
    } catch {
      return { success: false, message: "Unable to reach the server. Please try again." };
    }
  };

  const sendOtp = async (email: string, phone?: string, purpose: "register" | "login" | "reset_password" = "register") => {
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, purpose }),
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, message: "Error sending OTP. Please try again shortly." };
    }
  };

  const verifyOtp = async (email: string, code: string) => {
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, message: "Verification failed. Please try again." };
    }
  };

  const register = async (data: { name: string; email: string; phone: string; password: string; otpCode?: string }) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const resData = await res.json();

      if (resData.success && resData.user) {
        setUser(resData.user);
        closeAuthModal();
        return { success: true, message: resData.message };
      }
      return { success: false, message: resData.message || "Registration failed. Please try again." };
    } catch {
      return { success: false, message: "Unable to reach the server. Please try again." };
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (data: Partial<{ name: string; phone: string; email: string; defaultAddress: string; currentPassword?: string; newPassword?: string }>) => {
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, userId: user?.id }),
      });
      const resData = await res.json();

      if (resData.success && resData.user) {
        setUser(resData.user);
        return { success: true, message: resData.message };
      }
      return {
        success: false,
        message: resData.message || "Failed to update profile.",
        remainingAttempts: resData.remainingAttempts,
        isLocked: resData.isLocked,
      };
    } catch {
      return { success: false, message: "Network error. Please try again." };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        handleAuthSuccess,
        login,
        register,
        sendOtp,
        verifyOtp,
        logout,
        updateProfile,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
