"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface AdminContextType {
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  statusMessage: { type: "success" | "error"; text: string } | null;
  pendingOrdersCount: number;
  setPendingOrdersCount: (count: number) => void;
  showNotification: (type: "success" | "error", text: string) => void;
  login: (password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  uploadImage: (file: File, folder?: string) => Promise<{ success: boolean; url?: string; message?: string }>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({
  children,
  initialPendingOrders = 0,
  initialAuthenticated = false,
}: {
  children: React.ReactNode;
  initialPendingOrders?: number;
  initialAuthenticated?: boolean;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initialAuthenticated);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(initialPendingOrders);

  // Check auth session on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          localStorage.setItem("sg_admin_logged_in", "true");
        } else {
          setIsAuthenticated(false);
          localStorage.removeItem("sg_admin_logged_in");
        }
      } catch (err) {
        console.error("Auth check error:", err);
      } finally {
        setIsLoadingAuth(false);
      }
    }

    if (!initialAuthenticated) {
      checkAuth();
    }
  }, [initialAuthenticated]);

  const showNotification = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const login = async (password: string) => {
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        localStorage.setItem("sg_admin_logged_in", "true");
        router.refresh();
        return { success: true };
      } else {
        return { success: false, message: data.message || "Invalid Admin Password" };
      }
    } catch {
      return { success: false, message: "Network connection error. Please try again." };
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      setIsAuthenticated(false);
      localStorage.removeItem("sg_admin_logged_in");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const uploadImage = async (file: File, folder = "simplegrove/cms") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        showNotification("success", "Image uploaded successfully!");
        return { success: true, url: data.url };
      } else {
        showNotification("error", data.message || "Image upload failed.");
        return { success: false, message: data.message };
      }
    } catch {
      showNotification("error", "Error uploading image to server.");
      return { success: false, message: "Upload failed due to network error." };
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        isLoadingAuth,
        statusMessage,
        pendingOrdersCount,
        setPendingOrdersCount,
        showNotification,
        login,
        logout,
        uploadImage,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
