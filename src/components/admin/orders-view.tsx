"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Search, FileText, Phone, MessageCircle, Printer, Check, Truck, PackageCheck, X, RefreshCw } from "lucide-react";
import { Order } from "@/types/order";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./admin-context";

interface OrdersViewProps {
  initialOrders: Order[];
}

const STATUS_LIST: Array<{ key: string; label: string }> = [
  { key: "all", label: "All Orders" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

function orderStatusColor(status: Order["orderStatus"]) {
  switch (status) {
    case "confirmed":
      return "bg-blue-50 text-blue-700 border border-blue-200";
    case "shipped":
      return "bg-primary/10 text-primary border border-primary/20";
    case "cancelled":
      return "bg-rose-50 text-rose-700 border border-rose-200";
    case "delivered":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    default:
      return "bg-amber-50 text-amber-700 border border-amber-200";
  }
}

function getNextStep(status: Order["orderStatus"]): { next: Order["orderStatus"]; label: string } | null {
  switch (status) {
    case "pending":
      return { next: "confirmed", label: "Confirm" };
    case "confirmed":
      return { next: "shipped", label: "Ship" };
    case "shipped":
      return { next: "delivered", label: "Deliver" };
    default:
      return null;
  }
}

function toWhatsAppUrl(phone?: string) {
  if (!phone) return "#";
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printInvoiceDocument(order: Order) {
  const win = window.open("", "_blank", "width=820,height=920");
  if (!win) {
    window.print();
    return;
  }

  const invoiceNo = order.orderNumber || order.id;
  const orderDate = new Date(order.createdAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const paymentLabel =
    order.paymentMethod === "cash_on_delivery"
      ? "Cash on Delivery"
      : order.paymentMethod?.toUpperCase() || "Cash on Delivery";

  const rowsHtml = (order.items || [])
    .map(
      (item, i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${i + 1}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">${escapeHtml(item.productName)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;">${escapeHtml(formatPrice(item.price))}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">${escapeHtml(formatPrice(item.price * item.quantity))}</td>
      </tr>`
    )
    .join("");

  const discountRow =
    order.discountAmount > 0
      ? `<tr>
           <td style="padding:4px 0;color:#059669;">Discount${order.appliedCoupon ? ` (${escapeHtml(order.appliedCoupon)})` : ""}</td>
           <td style="padding:4px 0;text-align:right;color:#059669;">-${escapeHtml(formatPrice(order.discountAmount))}</td>
         </tr>`
      : "";

  const addressParts = [order.customer?.fullAddress, order.customer?.city, order.customer?.district]
    .filter(Boolean)
    .join(", ");

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice #${escapeHtml(invoiceNo)} - SimpleGrove</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; margin: 0; padding: 32px; background: #fff; }
    .invoice-box { max-width: 720px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #2563eb; margin: 0; }
    .brand-sub { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .inv-meta { text-align: right; }
    .inv-title { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; color: #111827; margin: 0; }
    .inv-sub { font-size: 12px; color: #4b5563; margin-top: 4px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; font-size: 13px; line-height: 1.5; }
    .card-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6b7280; margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { background: #f3f4f6; text-align: left; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #4b5563; border-bottom: 1px solid #e5e7eb; }
    .summary { width: 280px; margin-left: auto; font-size: 13px; }
    .summary td { padding: 5px 0; }
    .total-row td { border-top: 2px solid #111827; padding-top: 10px; font-size: 16px; font-weight: 800; color: #2563eb; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px dashed #d1d5db; text-align: center; font-size: 12px; color: #6b7280; }
    @page { size: auto; margin: 0; }
    @media print { body { padding: 14mm 16mm; } .invoice-box { border: none; padding: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="invoice-box">
    <div class="header">
      <div>
        <h1 class="brand">SimpleGrove</h1>
        <div class="brand-sub">Daily Essentials Made Safe &amp; Simple</div>
      </div>
      <div class="inv-meta">
        <h2 class="inv-title">INVOICE</h2>
        <div class="inv-sub"><strong>Invoice #:</strong> ${escapeHtml(invoiceNo)}</div>
        <div class="inv-sub"><strong>Date:</strong> ${escapeHtml(orderDate)}</div>
        <div class="inv-sub"><strong>Status:</strong> ${escapeHtml(order.orderStatus.toUpperCase())}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-label">Bill &amp; Ship To</div>
        <div style="font-weight:700;">${escapeHtml(order.customer?.fullName || "Customer")}</div>
        <div>Phone: ${escapeHtml(order.customer?.phone || "")}</div>
        <div>${escapeHtml(addressParts)}</div>
        ${order.customer?.specialNotes ? `<div style="margin-top:4px;color:#6b7280;">Note: ${escapeHtml(order.customer.specialNotes)}</div>` : ""}
      </div>
      <div class="card">
        <div class="card-label">Payment Details</div>
        <div><strong>Method:</strong> ${escapeHtml(paymentLabel)}</div>
        <div><strong>Payment Status:</strong> ${escapeHtml((order.paymentStatus || "pending").toUpperCase())}</div>
        ${order.transactionId ? `<div><strong>Trx ID:</strong> ${escapeHtml(order.transactionId)}</div>` : ""}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th>Product</th>
          <th style="width:70px;text-align:center;">Qty</th>
          <th style="width:110px;text-align:right;">Unit Price</th>
          <th style="width:120px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <table class="summary">
      <tr>
        <td style="color:#4b5563;">Subtotal</td>
        <td style="text-align:right;">${escapeHtml(formatPrice(order.subtotal || order.totalAmount))}</td>
      </tr>
      <tr>
        <td style="color:#4b5563;">Delivery Fee</td>
        <td style="text-align:right;">${escapeHtml(formatPrice(order.deliveryFee || 0))}</td>
      </tr>
      ${discountRow}
      <tr class="total-row">
        <td>Grand Total</td>
        <td style="text-align:right;">${escapeHtml(formatPrice(order.totalAmount))}</td>
      </tr>
    </table>

    <div class="footer">
      Thank you for shopping with SimpleGrove! For support, please contact our helpline.
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

export function OrdersView({ initialOrders }: OrdersViewProps) {
  const { showNotification, setPendingOrdersCount } = useAdmin();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrderFilter, setSelectedOrderFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshOrders = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/orders?fresh=1");
      const data = await res.json();
      if (data.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
        setPendingOrdersCount(
          data.orders.filter((o: Order) => o.orderStatus === "pending").length
        );
        showNotification("success", "Orders synced with live database.");
      }
    } catch {
      showNotification("error", "Failed to refresh orders.");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!activeOrder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveOrder(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeOrder]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const o of orders) {
      counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const handleUpdateOrderStatus = async (orderId: string, status: Order["orderStatus"]) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();

      if (data.success) {
        const updatedOrders = orders.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o));
        setOrders(updatedOrders);
        if (activeOrder?.id === orderId) {
          setActiveOrder({ ...activeOrder, orderStatus: status });
        }
        const newPending = updatedOrders.filter((o) => o.orderStatus === "pending").length;
        setPendingOrdersCount(newPending);
        showNotification("success", `Order #${orderId} updated to '${status}'.`);
      } else {
        showNotification("error", data.message || "Failed to update order status.");
      }
    } catch {
      showNotification("error", "Failed to update order status.");
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = selectedOrderFilter === "all" || o.orderStatus === selectedOrderFilter;
    const matchQuery = orderSearch
      ? o.customer?.fullName?.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customer?.phone?.includes(orderSearch) ||
        o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.orderNumber?.toLowerCase().includes(orderSearch.toLowerCase())
      : true;
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-200/80 border-l-4 border-l-blue-600 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Orders Manager</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Track new orders, filter by status, confirm or ship in one click, and print customer invoices.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefreshOrders}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-600" : ""}`} />
            <span>{isRefreshing ? "Refreshing..." : "Refresh Orders"}</span>
          </button>
        </div>

        {/* Status Filter Pills with Live Counts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {STATUS_LIST.map((st) => {
            const count = statusCounts[st.key] || 0;
            const isActive = selectedOrderFilter === st.key;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setSelectedOrderFilter(st.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span>{st.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? "bg-white/20 text-white" : "bg-white text-muted-olive"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border-warm">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive" />
            <input
              type="text"
              placeholder="Search orders by customer name, phone number, or Order ID..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {filteredOrders.map((o) => {
                const nextStep = getNextStep(o.orderStatus);
                return (
                  <tr key={o.id} className="hover:bg-surface-subtle/50">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setActiveOrder(o)}
                        className="font-mono font-bold text-primary hover:underline cursor-pointer"
                      >
                        {o.orderNumber || o.id}
                      </button>
                      <p className="text-[10px] text-muted-olive">
                        {new Date(o.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-neutral-900">{o.customer?.fullName || "Customer"}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <a
                          href={`tel:${o.customer?.phone}`}
                          className="text-[11px] text-primary hover:underline font-mono inline-flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          {o.customer?.phone}
                        </a>
                        {o.customer?.phone && (
                          <a
                            href={toWhatsAppUrl(o.customer.phone)}
                            target="_blank"
                            rel="noreferrer"
                            title="Message on WhatsApp"
                            className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded inline-flex items-center gap-0.5"
                          >
                            <MessageCircle className="w-3 h-3" />
                            WA
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-primary">{formatPrice(o.totalAmount)}</p>
                      <p className="text-[10px] text-muted-olive">{o.items?.length || 1} item(s)</p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block ${orderStatusColor(
                          o.orderStatus
                        )}`}
                      >
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {nextStep && (
                          <button
                            type="button"
                            onClick={() => handleUpdateOrderStatus(o.id, nextStep.next)}
                            className="px-2.5 py-1 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            {o.orderStatus === "pending" && <Check className="w-3 h-3" />}
                            {o.orderStatus === "confirmed" && <Truck className="w-3 h-3" />}
                            {o.orderStatus === "shipped" && <PackageCheck className="w-3 h-3" />}
                            <span>{nextStep.label}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveOrder(o)}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-200 text-[11px] font-semibold text-gray-700 hover:text-blue-600 cursor-pointer inline-flex items-center gap-1 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-olive">
                    No orders match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice & Order Details Modal */}
      {activeOrder && (
        <div
          onClick={() => setActiveOrder(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-border-warm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-5"
          >
            {/* Invoice Top Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-primary">
              <div>
                <p className="text-lg font-extrabold text-primary leading-none">SimpleGrove</p>
                <p className="text-[11px] text-muted-olive mt-1">Customer Tax / Sales Invoice</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-bold text-neutral-900">
                    Invoice #{activeOrder.orderNumber || activeOrder.id}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${orderStatusColor(
                      activeOrder.orderStatus
                    )}`}
                  >
                    {activeOrder.orderStatus}
                  </span>
                </div>
                <p className="text-[11px] text-muted-olive mt-0.5">
                  Date:{" "}
                  {new Date(activeOrder.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => printInvoiceDocument(activeOrder)}
                  className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  aria-label="Close invoice"
                  className="px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle hover:bg-surface-warm text-xs font-semibold text-primary inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Order Status Progress Stepper */}
            {activeOrder.orderStatus === "cancelled" ? (
              <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                <X className="w-4 h-4 shrink-0" />
                <span>This order has been cancelled. You can restore its status from the dropdown below if needed.</span>
              </div>
            ) : (
              <div className="bg-gray-50/80 border border-gray-200/80 rounded-xl p-3.5">
                <div className="grid grid-cols-4 gap-2">
                  {(["pending", "confirmed", "shipped", "delivered"] as const).map((step, idx) => {
                    const orderSteps = ["pending", "confirmed", "shipped", "delivered"];
                    const currentIdx = orderSteps.indexOf(activeOrder.orderStatus);
                    const isCompleted = currentIdx >= idx;
                    const isCurrent = currentIdx === idx;
                    return (
                      <div key={step} className="flex flex-col items-center text-center gap-1.5">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                            isCompleted
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-white border border-gray-300 text-gray-400"
                          } ${isCurrent ? "ring-4 ring-blue-100" : ""}`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                        </div>
                        <span
                          className={`text-[10px] font-semibold capitalize ${
                            isCompleted ? "text-gray-900" : "text-gray-400"
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bill To & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200/80 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Bill &amp; Ship To</p>
                <p className="text-sm font-bold text-gray-900">{activeOrder.customer?.fullName || "Customer"}</p>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {activeOrder.customer?.fullAddress}
                  {activeOrder.customer?.city ? `, ${activeOrder.customer.city}` : ""}
                  {activeOrder.customer?.district ? `, ${activeOrder.customer.district}` : ""}
                </p>
                {activeOrder.customer?.specialNotes && (
                  <p className="text-[11px] text-gray-500 italic">
                    Note: {activeOrder.customer.specialNotes}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <a
                    href={`tel:${activeOrder.customer?.phone}`}
                    className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 inline-flex items-center gap-1 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{activeOrder.customer?.phone}</span>
                  </a>
                  {activeOrder.customer?.phone && (
                    <a
                      href={toWhatsAppUrl(activeOrder.customer.phone)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-1.5 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-olive">Payment Summary</p>
                <p>
                  <span className="text-muted-olive">Method:</span>{" "}
                  <span className="font-semibold text-neutral-900">
                    {activeOrder.paymentMethod === "cash_on_delivery"
                      ? "Cash on Delivery"
                      : activeOrder.paymentMethod?.toUpperCase() || "Cash on Delivery"}
                  </span>
                </p>
                <p>
                  <span className="text-muted-olive">Payment Status:</span>{" "}
                  <span className="font-semibold uppercase text-neutral-900">
                    {activeOrder.paymentStatus || "pending"}
                  </span>
                </p>
                {activeOrder.transactionId && (
                  <p>
                    <span className="text-muted-olive">Trx ID:</span>{" "}
                    <span className="font-mono font-semibold">{activeOrder.transactionId}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Invoice Line Items Table */}
            <div className="rounded-xl border border-border-warm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-border-warm text-[10px] font-bold uppercase tracking-wider text-muted-olive">
                  <tr>
                    <th className="py-2.5 px-3">Item</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {(activeOrder.items || []).map((item, idx) => (
                    <tr key={`${item.productId}-${idx}`}>
                      <td className="py-2.5 px-3 font-semibold text-neutral-900">{item.productName}</td>
                      <td className="py-2.5 px-3 text-center">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right text-muted-olive">{formatPrice(item.price)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="px-4 py-3 bg-surface-subtle border-t border-border-warm space-y-1 text-xs">
                <div className="flex justify-between text-muted-olive">
                  <span>Subtotal</span>
                  <span>{formatPrice(activeOrder.subtotal || activeOrder.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-muted-olive">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(activeOrder.deliveryFee || 0)}</span>
                </div>
                {activeOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount{activeOrder.appliedCoupon ? ` (${activeOrder.appliedCoupon})` : ""}</span>
                    <span>-{formatPrice(activeOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-border-warm">
                  <span className="font-bold text-neutral-900">Grand Total</span>
                  <span className="text-base font-extrabold text-primary">
                    {formatPrice(activeOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Status Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-warm">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-olive">Status:</span>
                <select
                  value={activeOrder.orderStatus}
                  onChange={(e) => handleUpdateOrderStatus(activeOrder.id, e.target.value as Order["orderStatus"])}
                  className="text-xs px-3 py-1.5 rounded-xl border border-border-warm bg-white font-semibold cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="px-4 py-2 rounded-xl border border-border-warm bg-surface-subtle hover:bg-surface-warm text-xs font-semibold text-primary cursor-pointer"
                >
                  Close
                </button>
                {(() => {
                  const nextStep = getNextStep(activeOrder.orderStatus);
                  if (!nextStep) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => handleUpdateOrderStatus(activeOrder.id, nextStep.next)}
                      className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{nextStep.label}</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
