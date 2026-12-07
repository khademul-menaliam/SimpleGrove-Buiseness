"use client";

import React, { useState, useMemo } from "react";
import { Search, Eye, Phone, MessageCircle, Printer, Check, Truck, PackageCheck, X } from "lucide-react";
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
      return "bg-destructive/10 text-destructive border border-destructive/20";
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
      return { next: "shipped", label: "Mark Shipped" };
    case "shipped":
      return { next: "delivered", label: "Mark Delivered" };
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

export function OrdersView({ initialOrders }: OrdersViewProps) {
  const { showNotification, setPendingOrdersCount } = useAdmin();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrderFilter, setSelectedOrderFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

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
        o.id.toLowerCase().includes(orderSearch.toLowerCase())
      : true;
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Orders Manager</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            Click any status tab to filter, use quick-action buttons to move orders forward, or open an order to view items &amp; print.
          </p>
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  isActive
                    ? "bg-primary text-on-primary shadow-xs"
                    : "bg-surface-subtle border border-border-warm text-primary hover:bg-surface-warm"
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
                <th className="py-3 px-4">Order ID &amp; Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Delivery Address</th>
                <th className="py-3 px-4">Items &amp; Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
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
                        {o.id}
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
                    <td className="py-3 px-4 text-muted-olive max-w-xs truncate">
                      {o.customer?.fullAddress}, {o.customer?.city || ""}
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
                          className="px-2.5 py-1 rounded-lg border border-border-warm bg-white hover:bg-surface-subtle text-[11px] font-semibold text-primary cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                        <select
                          aria-label={`Change status for order ${o.id}`}
                          value={o.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as Order["orderStatus"])}
                          className="text-[11px] px-2 py-1 rounded-lg border border-border-warm bg-white font-semibold cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-olive">
                    No orders match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details & Packing Slip Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-surface-card rounded-2xl border border-border-warm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-warm">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline-sm text-base sm:text-lg font-bold text-primary">
                    Order #{activeOrder.id}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${orderStatusColor(
                      activeOrder.orderStatus
                    )}`}
                  >
                    {activeOrder.orderStatus}
                  </span>
                </div>
                <p className="text-xs text-muted-olive mt-0.5">
                  Placed on{" "}
                  {new Date(activeOrder.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl border border-border-warm bg-surface-subtle hover:bg-surface-warm text-xs font-semibold text-primary inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  aria-label="Close order details"
                  className="p-1.5 rounded-full text-muted-olive hover:text-primary hover:bg-surface-subtle cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Customer & Delivery Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-olive">Customer</p>
                <p className="text-sm font-bold text-primary">{activeOrder.customer?.fullName || "Customer"}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${activeOrder.customer?.phone}`}
                    className="px-2.5 py-1 rounded-lg bg-white border border-border-warm text-xs font-semibold text-primary inline-flex items-center gap-1 hover:border-primary"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{activeOrder.customer?.phone}</span>
                  </a>
                  {activeOrder.customer?.phone && (
                    <a
                      href={toWhatsAppUrl(activeOrder.customer.phone)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 hover:bg-emerald-100"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-warm space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-olive">Delivery Address</p>
                <p className="text-xs font-medium text-neutral-800 leading-relaxed">
                  {activeOrder.customer?.fullAddress}
                  {activeOrder.customer?.city ? `, ${activeOrder.customer.city}` : ""}
                </p>
                {activeOrder.customer?.specialNotes && (
                  <p className="text-[11px] text-muted-olive italic">
                    Note: {activeOrder.customer.specialNotes}
                  </p>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div className="rounded-xl border border-border-warm overflow-hidden">
              <div className="px-4 py-2.5 bg-surface-subtle border-b border-border-warm text-[11px] font-bold uppercase tracking-wider text-muted-olive">
                Ordered Items ({activeOrder.items?.length || 0})
              </div>
              <div className="divide-y divide-border-warm">
                {(activeOrder.items || []).map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral-900 truncate">{item.productName}</p>
                      <p className="text-[11px] text-muted-olive">
                        Qty: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <span className="font-bold text-primary shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 bg-surface-subtle border-t border-border-warm flex items-center justify-between text-xs">
                <span className="font-semibold text-muted-olive">
                  Total ({activeOrder.paymentMethod?.toUpperCase() || "COD"})
                </span>
                <span className="text-base font-extrabold text-primary">
                  {formatPrice(activeOrder.totalAmount)}
                </span>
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
      )}
    </div>
  );
}
