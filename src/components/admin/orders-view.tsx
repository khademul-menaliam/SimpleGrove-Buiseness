"use client";

import React, { useState } from "react";
import { Order } from "@/types/order";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./admin-context";

interface OrdersViewProps {
  initialOrders: Order[];
}

function orderStatusColor(status: Order["orderStatus"]) {
  switch (status) {
    case "shipped":
      return "bg-primary/10 text-primary";
    case "cancelled":
      return "bg-destructive/10 text-destructive";
    case "delivered":
      return "bg-success-leaf/10 text-success-leaf";
    default:
      return "bg-amber-500/10 text-amber-600";
  }
}

export function OrdersView({ initialOrders }: OrdersViewProps) {
  const { showNotification, setPendingOrdersCount } = useAdmin();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrderFilter, setSelectedOrderFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");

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
        const newPending = updatedOrders.filter((o) => o.orderStatus === "pending").length;
        setPendingOrdersCount(newPending);
        showNotification("success", `Order #${orderId} status updated to '${status}'.`);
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div>
          <h2 className="font-headline-sm text-lg font-bold text-primary">Customer Orders Manager</h2>
          <p className="text-xs text-muted-olive mt-0.5">
            View, filter, and update customer order fulfillment statuses nationwide.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedOrderFilter}
            onChange={(e) => setSelectedOrderFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border-warm bg-surface-subtle text-xs font-semibold cursor-pointer"
          >
            <option value="all">All Orders ({orders.length})</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border-warm">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-olive text-[18px]">
              search
            </span>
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
                <th className="py-3 px-4">Order ID & Date</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Delivery Address</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-4">
                    <p className="font-mono font-bold text-primary">{o.id}</p>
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
                    <a
                      href={`tel:${o.customer?.phone}`}
                      className="text-[11px] text-primary hover:underline font-mono"
                    >
                      {o.customer?.phone}
                    </a>
                  </td>
                  <td className="py-3 px-4 text-muted-olive max-w-xs truncate">
                    {o.customer?.fullAddress}, {o.customer?.city || ""}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold">{o.items?.length || 1} items</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-primary">{formatPrice(o.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${orderStatusColor(
                        o.orderStatus
                      )}`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as any)}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-border-warm bg-white font-semibold cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-olive">
                    No orders match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
