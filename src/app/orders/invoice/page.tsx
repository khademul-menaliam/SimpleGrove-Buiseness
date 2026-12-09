"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Printer, ArrowLeft, Search, AlertCircle, ShieldCheck, Truck } from "lucide-react";
import { Order } from "@/types/order";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";

function CustomerInvoiceContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchInvoice = async (ordNo: string, phoneNo: string) => {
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
        setError(data.error || "Invoice not found for this Order Number and Phone.");
      }
    } catch {
      setError("Unable to load invoice. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder && initialPhone) {
      fetchInvoice(initialOrder, initialPhone);
    }
  }, [initialOrder, initialPhone]);

  return (
    <div className="min-h-[80vh] bg-canvas py-4 sm:py-6 px-3 sm:px-6 print:bg-white print:p-0">
      <style>{`
        @page { size: auto; margin: 0; }
        @media print {
          header, footer, nav, .no-print { display: none !important; }
          body { padding: 14mm 16mm !important; background: #fff !important; }
        }
      `}</style>

      <div className="max-w-3xl mx-auto space-y-5">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href={
              order
                ? `/track-order?order=${encodeURIComponent(order.orderNumber || order.id)}&phone=${encodeURIComponent(order.customer.phone)}`
                : "/track-order"
            }
            className="text-xs sm:text-sm font-semibold text-ink-muted hover:text-brand inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Order Tracking</span>
          </Link>

          {order && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF</span>
            </button>
          )}
        </div>

        {/* Lookup Form (if not loaded yet) */}
        {!order && (
          <div className="no-print bg-white rounded-2xl border border-border-warm shadow-xs p-5 sm:p-6 space-y-4">
            <div>
              <h1 className="text-lg font-extrabold text-ink">View Order Invoice</h1>
              <p className="text-xs text-ink-muted mt-0.5">
                Enter your Order Number and Phone Number to open your printable invoice.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchInvoice(orderNumber, phone);
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                placeholder="Order # (e.g. SG-498210)"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs sm:text-sm font-mono focus:outline-none focus:border-brand"
              />
              <input
                type="tel"
                placeholder="Phone (01XXXXXXXXX)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="sm:col-span-4 px-3.5 py-2.5 rounded-xl border border-border-warm bg-surface-subtle text-xs sm:text-sm font-mono focus:outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>{isLoading ? "Loading..." : "Get Invoice"}</span>
              </button>
            </form>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {/* Printable Invoice Card */}
        {order && (
          <div className="bg-white rounded-2xl border border-border-warm shadow-xs p-5 sm:p-8 space-y-6 print:border-0 print:shadow-none print:p-0">
            {/* Invoice Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-brand">
              <div>
                <h1 className="text-2xl font-extrabold text-brand tracking-tight">
                  {siteConfig.name}
                </h1>
                <p className="text-xs text-ink-muted mt-0.5">
                  Helpline: {siteConfig.hotline} • {siteConfig.address.formatted}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="text-xs font-bold uppercase tracking-widest text-ink-muted block">
                  Order Invoice
                </span>
                <p className="text-base sm:text-lg font-extrabold font-mono text-ink">
                  #{order.orderNumber || order.id}
                </p>
                <p className="text-xs text-ink-muted">
                  Date:{" "}
                  {new Date(order.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            </div>

            {/* Billed & Shipped To + Fulfillment & Warranty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-1.5">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Billed &amp; Shipped To
                </h2>
                <p className="text-sm font-bold text-ink">{order.customer.fullName}</p>
                <p className="text-ink-muted font-mono">Phone: {order.customer.phone}</p>
                <p className="text-ink leading-relaxed">{order.customer.fullAddress}</p>
                {order.customer.specialNotes && (
                  <p className="text-ink-muted italic">Note: {order.customer.specialNotes}</p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-surface-subtle border border-border-warm space-y-1.5">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Fulfillment &amp; Payment
                </h2>
                <p>
                  <span className="text-ink-muted">Order Status:</span>{" "}
                  <span className="font-bold uppercase text-brand">{order.orderStatus}</span>
                </p>
                <p>
                  <span className="text-ink-muted">Payment Method:</span>{" "}
                  <span className="font-semibold text-ink">
                    {order.paymentMethod === "cash_on_delivery"
                      ? "Cash on Delivery"
                      : order.paymentMethod.toUpperCase()}
                  </span>
                </p>
                <p>
                  <span className="text-ink-muted">Payment Status:</span>{" "}
                  <span className="font-semibold uppercase text-ink">{order.paymentStatus}</span>
                </p>
                <div className="pt-1 flex items-center gap-3 text-[11px] text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> 7-Day Replacement
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Express Delivery
                  </span>
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="rounded-xl border border-border-warm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-border-warm text-[11px] uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="py-2.5 px-3 sm:px-4">Product</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 sm:px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {(order.items || []).map((item, idx) => (
                    <tr key={`${item.productId}-${idx}`}>
                      <td className="py-3 px-3 sm:px-4 font-semibold text-ink">{item.productName}</td>
                      <td className="py-3 px-3 text-center">{item.quantity}</td>
                      <td className="py-3 px-3 text-right text-ink-muted">
                        {formatPrice(item.price, { locale: "en" })}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-bold text-ink">
                        {formatPrice(item.price * item.quantity, { locale: "en" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="px-4 py-3.5 bg-surface-subtle border-t border-border-warm space-y-1.5 text-xs">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal || order.totalAmount, { locale: "en" })}</span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(order.deliveryFee || 0, { locale: "en" })}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Discount{order.appliedCoupon ? ` (${order.appliedCoupon})` : ""}</span>
                    <span>-{formatPrice(order.discountAmount, { locale: "en" })}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-border-warm text-sm sm:text-base font-extrabold">
                  <span className="text-ink">Grand Total</span>
                  <span className="text-brand">{formatPrice(order.totalAmount, { locale: "en" })}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-dashed border-border-warm text-center text-[11px] text-ink-muted">
              Thank you for shopping with {siteConfig.name}! For support, call {siteConfig.hotline}.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs text-ink-muted">
          Loading invoice...
        </div>
      }
    >
      <CustomerInvoiceContent />
    </Suspense>
  );
}
