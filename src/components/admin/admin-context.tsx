"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/types/user";

interface AdminContextType {
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  adminUser: User | null;
  statusMessage: { type: "success" | "error"; text: string } | null;
  pendingOrdersCount: number;
  setPendingOrdersCount: (count: number) => void;
  showNotification: (type: "success" | "error", text: string) => void;
  clearNotification: () => void;
  logout: () => Promise<void>;
  uploadImage: (file: File, folder?: string) => Promise<{ success: boolean; url?: string; message?: string }>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({
  children,
  initialPendingOrders = 0,
  initialAuthenticated = false,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialPendingOrders?: number;
  initialAuthenticated?: boolean;
  initialUser?: User | null;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initialAuthenticated);
  const [adminUser, setAdminUser] = useState<User | null>(initialUser);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(!initialAuthenticated);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(initialPendingOrders);
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check auth session on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          setAdminUser(data.user || null);
          localStorage.setItem("sg_admin_logged_in", "true");
        } else {
          setIsAuthenticated(false);
          setAdminUser(null);
          localStorage.removeItem("sg_admin_logged_in");
        }
      } catch (err) {
        console.error("Auth check error:", err);
      } finally {
        setIsLoadingAuth(false);
      }
    }

    checkAuth();
  }, []);

  const clearNotification = () => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }
    setStatusMessage(null);
  };

  const showNotification = (type: "success" | "error", text: string) => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }
    setStatusMessage({ type, text });
    notificationTimerRef.current = setTimeout(() => {
      setStatusMessage(null);
      notificationTimerRef.current = null;
    }, 5000);
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await fetch("/api/admin/auth", { method: "DELETE" });
      setIsAuthenticated(false);
      setAdminUser(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("sg_admin_logged_in");
        localStorage.removeItem("sg_customer_user");
      }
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
        adminUser,
        statusMessage,
        pendingOrdersCount,
        setPendingOrdersCount,
        showNotification,
        clearNotification,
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
