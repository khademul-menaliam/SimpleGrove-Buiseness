"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Package,
  CheckCircle2,
  Truck,
  PackageCheck,
  Clock,
  XCircle,
  FileText,
  MapPin,
  Phone,
  AlertCircle,
} from "lucide-react";
import { Order, OrderStatus } from "@/types/order";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";

const STEPS: Array<{ key: OrderStatus; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "pending", label: "Order Placed", desc: "We received your order", icon: Clock },
  { key: "confirmed", label: "Confirmed", desc: "Verified and being packed", icon: CheckCircle2 },
  { key: "shipped", label: "Shipped", desc: "Out for delivery", icon: Truck },
  { key: "delivered", label: "Delivered", desc: "Package delivered", icon: PackageCheck },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "processing") return 1;
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const lookupOrder = async (ordNo: string, phoneNo: string) => {
    if (!ordNo.trim() || !phoneNo.trim()) {
      setError("Please enter both your Order Number and Phone Number.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/orders?orderNumber=${encodeURIComponent(ordNo.trim())}&phone=${encodeURIComponent(phoneNo.trim())}`
      );
      const data = await res.json();
      if (data.success && data.order) {
        setOrder(data.order);
      } else {
        setOrder(null);
        setError(data.error || "No matching order found. Please check your Order Number and Phone.");
      }
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder && initialPhone) {
      lookupOrder(initialOrder, initialPhone);
    }
  }, [initialOrder, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupOrder(orderNumber, phone);
  };

  const currentStepIdx = order ? getStepIndex(order.orderStatus) : 0;

  return (
    <div className="min-h-[80vh] bg-canvas py-4 sm:py-6 px-3 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Page Header & Search Card */}
        <div className="bg-white rounded-2xl border border-border-warm shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-ink">Track My Order</h1>
              <p className="text-xs sm:text-sm text-ink-muted">
                Enter your Order Number and Phone Number to check live delivery progress.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-ink mb-1">Order Number</label>
              <input
                type="text"
                placeholder="e.g. SG-498210"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs sm:text-sm font-mono focus:outline-none focus:border-brand"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-ink mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs sm:text-sm font-mono focus:outline-none focus:border-brand"
              />
            </div>
            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                <span>{isLoading ? "Checking..." : "Track Order"}</span>
              </button>
            </div>
          </form>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Order Result */}
        {order && (
          <div className="space-y-4">
            {/* Status & Timeline Card */}
            <div className="bg-white rounded-2xl border border-border-warm shadow-xs p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-warm">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                    Order Number
                  </span>
                  <span className="text-base sm:text-lg font-extrabold font-mono text-brand">
                    {order.orderNumber || order.id}
                  </span>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <Link
                  href={`/orders/invoice?order=${encodeURIComponent(order.orderNumber || order.id)}&phone=${encodeURIComponent(order.customer.phone)}`}
                  className="px-4 py-2 rounded-xl bg-brand-soft hover:bg-brand text-brand hover:text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Invoice</span>
                </Link>
              </div>

              {order.orderStatus === "cancelled" ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800 text-xs sm:text-sm">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">Order Cancelled</p>
                    <p className="text-xs opacity-90">
                      Need help? Call our helpline at{" "}
                      <a href={`tel:${siteConfig.hotline}`} className="underline font-semibold">
                        {siteConfig.hotline}
                      </a>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Shipment Updates
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {STEPS.map((st, idx) => {
                      const done = idx <= currentStepIdx;
                      const IconComp = st.icon;
                      return (
                        <div
                          key={st.key}
                          className={`p-3 rounded-xl border transition-colors ${
                            done
                              ? "bg-brand-soft/60 border-brand/30 text-ink"
                              : "bg-surface-subtle border-border-warm text-ink-muted opacity-70"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                done ? "bg-brand text-white" : "bg-white border border-border-warm text-ink-muted"
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-bold">{st.label}</span>
                          </div>
                          <p className="text-[11px] mt-1.5">{st.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Delivery & Items Card */}
            <div className="bg-white rounded-2xl border border-border-warm shadow-xs p-5 sm:p-6 space-y-4">
              <h2 className="text-sm font-bold text-ink">Delivery &amp; Items</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-ink">
                    <MapPin className="w-3.5 h-3.5 text-brand" />
                    <span>Shipping Address</span>
                  </div>
                  <p className="font-semibold text-ink">{order.customer.fullName}</p>
                  <p className="text-ink-muted">{order.customer.fullAddress}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-ink">
                    <Phone className="w-3.5 h-3.5 text-brand" />
                    <span>Contact &amp; Payment</span>
                  </div>
                  <p className="font-mono font-semibold text-ink">{order.customer.phone}</p>
                  <p className="text-ink-muted">
                    {order.paymentMethod === "cash_on_delivery"
                      ? "Cash on Delivery"
                      : order.paymentMethod.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border-warm overflow-hidden">
                <div className="divide-y divide-border-warm">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="font-medium text-ink truncate">
                        {item.productName} <span className="text-ink-muted">× {item.quantity}</span>
                      </span>
                      <span className="font-bold text-ink shrink-0">
                        {formatPrice(item.price * item.quantity, { locale: "en" })}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 bg-surface-subtle border-t border-border-warm flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-ink">Total Payable</span>
                  <span className="text-brand">{formatPrice(order.totalAmount, { locale: "en" })}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs text-ink-muted">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}

