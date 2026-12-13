"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Users,
  UserPlus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  CreditCard,
  Search,
  UserX,
  Phone,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Receipt,
} from "lucide-react";
import { CustomerWithStats } from "@/types/user";
import { useAdmin } from "./admin-context";
import { formatPrice } from "@/lib/utils";

interface UsersViewProps {
  initialCustomers?: CustomerWithStats[];
}

export function UsersView({ initialCustomers = [] }: UsersViewProps) {
  const { showNotification } = useAdmin();
  const [customers, setCustomers] = useState<CustomerWithStats[]>(initialCustomers);
  const [isLoading, setIsLoading] = useState(initialCustomers.length === 0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");

  // Selected customer for full drawer/modal details
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithStats | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [customerModalTab, setCustomerModalTab] = useState<"profile" | "orders">("profile");

  // Add customer modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [addError, setAddError] = useState("");

  // Edit / Password reset state inside detail modal
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [newResetPassword, setNewResetPassword] = useState("");

  const loadCustomers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.success && Array.isArray(data.customers)) {
        setCustomers(data.customers);
      }
    } catch {
      showNotification("error", "Failed to fetch customer accounts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialCustomers.length === 0) {
      loadCustomers();
    }
  }, [initialCustomers.length]);

  const openCustomerDetails = (customer: CustomerWithStats) => {
    // Instantly display customer details from current memory with 0 lag
    setSelectedCustomer(customer);
    setIsLoadingDetails(false);

    // Sync in background silently
    fetch(`/api/admin/users/${customer.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.customer) {
          setSelectedCustomer(data.customer);
        }
      })
      .catch(() => {});
  };

  const handleToggleStatus = async (customer: CustomerWithStats) => {
    const nextStatus = customer.status === "active" ? "suspended" : "active";
    try {
      const res = await fetch(`/api/admin/users/${customer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", `Customer status set to ${nextStatus}`);
        setCustomers((prev) =>
          prev.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c))
        );
        if (selectedCustomer?.id === customer.id) {
          setSelectedCustomer((prev) => (prev ? { ...prev, status: nextStatus } : null));
        }
      }
    } catch {
      showNotification("error", "Failed to update status");
    }
  };

  const handleResetPassword = async () => {
    if (!selectedCustomer || !newResetPassword || newResetPassword.length < 6) {
      showNotification("error", "Password must be at least 6 characters");
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${selectedCustomer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: newResetPassword }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification("success", "Password updated successfully!");
        setIsResettingPassword(false);
        setNewResetPassword("");
      } else {
        showNotification("error", data.message || "Failed to reset password");
      }
    } catch {
      showNotification("error", "Server error resetting password");
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setIsSubmittingNew(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          phone: newPhone,
          password: newPassword || undefined,
          defaultAddress: newAddress,
        }),
      });
      const data = await res.json();

      if (data.success) {
        showNotification("success", "Customer created successfully!");
        setIsAddModalOpen(false);
        setNewName("");
        setNewEmail("");
        setNewPhone("");
        setNewPassword("");
        setNewAddress("");
        loadCustomers();
      } else {
        setAddError(data.message || "Failed to create customer.");
      }
    } catch {
      setAddError("Network error occurred.");
    } finally {
      setIsSubmittingNew(false);
    }
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return true;
    });
  }, [customers, searchQuery, statusFilter]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + itemsPerPage);

  // Metric summaries
  const totalCustomersCount = customers.length;
  const activeCustomersCount = customers.filter((c) => c.status === "active").length;
  const totalSpendAll = customers.reduce((sum, c) => sum + (c.totalSpend || 0), 0);
  const totalOrdersAll = customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Customers</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            View registered customers, contact details, account status, and past orders in one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-white" />
            <span>Add Customer</span>
          </button>

          <button
            onClick={loadCustomers}
            className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4 text-primary" />
          </button>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-olive">Total Customers</p>
            <p className="text-lg font-bold text-primary">{totalCustomersCount}</p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <p className="text-xs text-muted-olive">Active Accounts</p>
            <p className="text-lg font-bold text-emerald-700">{activeCustomersCount}</p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <p className="text-xs text-muted-olive">Total Orders Placed</p>
            <p className="text-lg font-bold text-amber-700">{totalOrdersAll}</p>
          </div>
        </div>

        <div className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-bamboo-tan/20 text-wood-brown flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5 text-wood-brown" />
          </div>
          <div>
            <p className="text-xs text-muted-olive">Lifetime Spend</p>
            <p className="text-lg font-bold text-wood-brown font-price-md">
              {formatPrice(totalSpendAll, { locale: "en" })}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface-card rounded-2xl border border-border-warm p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-olive" />
          <input
            type="text"
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === "all"
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface-subtle text-neutral-700 hover:bg-surface-container"
              }`}
            >
              All ({customers.length})
            </button>
            <button
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === "active"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-surface-subtle text-emerald-800 hover:bg-emerald-50"
              }`}
            >
              Active ({activeCustomersCount})
            </button>
            <button
              onClick={() => setStatusFilter("suspended")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === "suspended"
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-surface-subtle text-rose-800 hover:bg-rose-50"
              }`}
            >
              Suspended ({customers.length - activeCustomersCount})
            </button>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-border-warm/60">
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-border-warm bg-surface-subtle text-xs font-semibold text-primary cursor-pointer"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customer List Table */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-muted-olive">Loading customer accounts...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-muted-olive space-y-2">
            <UserX className="w-10 h-10 text-muted-olive/60 mx-auto" />
            <p className="text-sm font-semibold">No customers found matching your criteria</p>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface-subtle/80 text-muted-olive text-[11px] uppercase tracking-wider border-b border-border-warm">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Customer</th>
                    <th className="py-3.5 px-4 font-bold">Mobile Phone</th>
                    <th className="py-3.5 px-4 font-bold text-center">Total Orders</th>
                    <th className="py-3.5 px-4 font-bold text-right">Lifetime Spend</th>
                    <th className="py-3.5 px-4 font-bold text-center">Status</th>
                    <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {paginatedCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-surface-subtle/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                            {c.name ? c.name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-primary truncate">{c.name}</p>
                            <p className="text-[11px] text-muted-olive truncate">{c.email || "No email provided"}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-neutral-800 font-semibold flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-muted-olive shrink-0" />
                          <span>{c.phone}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-surface-subtle font-bold text-primary text-xs border border-border-warm">
                          {c.totalOrders} {c.totalOrders === 1 ? "Order" : "Orders"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-price-md font-bold text-primary">
                        {formatPrice(c.totalSpend, { locale: "en" })}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                            c.status === "active"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : "bg-rose-100 text-rose-800 border border-rose-300"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              c.status === "active" ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                          />
                          <span className="capitalize">{c.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openCustomerDetails(c)}
                          className="px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>View Details</span>
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-t border-border-warm bg-surface-subtle/40">
              <p className="text-xs text-muted-olive">
                Showing <strong className="text-primary">{filteredCustomers.length > 0 ? startIndex + 1 : 0}</strong> to{" "}
                <strong className="text-primary">{Math.min(startIndex + itemsPerPage, filteredCustomers.length)}</strong> of{" "}
                <strong className="text-primary">{filteredCustomers.length}</strong> customers
              </p>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5 self-center sm:self-auto">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-surface-card hover:bg-surface-warm text-xs font-semibold text-primary disabled:opacity-30 cursor-pointer flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                    .map((page, idx, arr) => {
                      const prevPage = arr[idx - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && <span className="px-1 text-xs text-muted-olive">...</span>}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentPage === page
                                ? "bg-primary text-on-primary shadow-xs"
                                : "border border-border-warm bg-surface-card hover:bg-surface-warm text-primary"
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    className="px-3 py-1.5 rounded-lg border border-border-warm bg-surface-card hover:bg-surface-warm text-xs font-semibold text-primary disabled:opacity-30 cursor-pointer flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CUSTOMER DETAILS SLIDE-OVER / MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-surface-card rounded-3xl border border-border-warm shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-[#1B4332] text-white p-6 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 text-bamboo-tan flex items-center justify-center font-bold text-xl">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">{selectedCustomer.name}</h3>
                  <p className="text-xs text-neutral-200">{selectedCustomer.email} • {selectedCustomer.phone}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm">
              {/* Quick metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <p className="text-[11px] text-gray-500 font-semibold">Total Orders</p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">{selectedCustomer.totalOrders}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <p className="text-[11px] text-gray-500 font-semibold">Total Spend</p>
                  <p className="text-base font-bold text-emerald-600 font-price-md mt-0.5">
                    {formatPrice(selectedCustomer.totalSpend, { locale: "en" })}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <p className="text-[11px] text-gray-500 font-semibold">Status</p>
                  <p className="text-base font-bold capitalize mt-0.5 text-gray-900">
                    {selectedCustomer.status}
                  </p>
                </div>
              </div>

              {/* Clean 2-Tab Switcher */}
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <button
                  type="button"
                  onClick={() => setCustomerModalTab("profile")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    customerModalTab === "profile"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Profile &amp; Details
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerModalTab("orders")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    customerModalTab === "orders"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Order History ({selectedCustomer.recentOrders?.length || 0})</span>
                </button>
              </div>

              {/* Profile Tab */}
              {customerModalTab === "profile" && (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5">
                  <div className="flex justify-between text-xs py-1 border-b border-gray-200/70">
                    <span className="text-gray-500">Account ID:</span>
                    <span className="font-mono font-semibold text-gray-900">{selectedCustomer.id}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1 border-b border-gray-200/70">
                    <span className="text-gray-500">Joined Date:</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(selectedCustomer.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs py-1">
                    <span className="text-gray-500">Shipping Address:</span>
                    <span className="font-semibold text-gray-900 text-right max-w-xs">
                      {selectedCustomer.defaultAddress || "No default address set"}
                    </span>
                  </div>
                </div>
              )}

              {/* Order History Tab */}
              {customerModalTab === "orders" && (
                <div>
                  {isLoadingDetails ? (
                    <div className="py-6 text-center">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Loading order history...</p>
                    </div>
                  ) : !selectedCustomer.recentOrders || selectedCustomer.recentOrders.length === 0 ? (
                    <div className="p-6 rounded-xl bg-gray-50 border border-gray-200 text-center text-gray-500 text-xs">
                      No orders placed yet by this customer.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedCustomer.recentOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-gray-900">{ord.orderNumber}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                                {ord.orderStatus}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1">
                              {new Date(ord.createdAt).toLocaleDateString()} • {ord.items.length} items
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-bold text-gray-900 font-price-md">
                              {formatPrice(ord.totalAmount, { locale: "en" })}
                            </p>
                            <span className="text-[10px] text-gray-500 capitalize">{ord.paymentMethod}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Reset Password Form */}
              {isResettingPassword && (
                <div className="p-4 rounded-2xl bg-surface-subtle border border-border-warm space-y-3 animate-fade-in">
                  <h5 className="font-bold text-xs text-primary">Reset Customer Password</h5>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      placeholder="Enter new password (min 6 chars)..."
                      value={newResetPassword}
                      onChange={(e) => setNewResetPassword(e.target.value)}
                      className="flex-1 px-3 py-2 bg-surface-card rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-forest-deep transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsResettingPassword(false)}
                      className="px-3 py-2 rounded-xl bg-surface-subtle text-muted-olive text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 border-t border-border-warm bg-surface-subtle/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedCustomer)}
                  className={`px-3 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                    selectedCustomer.status === "active"
                      ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                      : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  }`}
                >
                  {selectedCustomer.status === "active" ? "Suspend Account" : "Activate Account"}
                </button>

                {!isResettingPassword && (
                  <button
                    type="button"
                    onClick={() => setIsResettingPassword(true)}
                    className="px-3 py-2 rounded-xl bg-surface-card border border-border-warm text-primary font-bold text-xs hover:bg-surface-warm transition-colors cursor-pointer"
                  >
                    Reset Password
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-forest-deep transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD CUSTOMER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-surface-card rounded-3xl border border-border-warm shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-warm">
              <h3 className="font-bold text-base text-primary flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary" />
                <span>Add Customer Account</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl text-muted-olive hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold">
                {addError}
              </div>
            )}

            <form onSubmit={handleCreateCustomer} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-primary mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Customer name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-primary mb-1">Phone (1-to-1) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block font-bold text-primary mb-1">Email (1-to-1) *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-primary mb-1">Password (Optional)</label>
                <input
                  type="password"
                  placeholder="Defaults to phone number..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block font-bold text-primary mb-1">Default Shipping Address</label>
                <textarea
                  rows={2}
                  placeholder="Full address..."
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-surface-subtle text-muted-olive text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNew}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingNew ? "Saving..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
