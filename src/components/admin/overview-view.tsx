"use client";

import React from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { Order } from "@/types/order";
import { formatPrice } from "@/lib/utils";
import {
  ExternalLink,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  ShoppingCart,
  Clock,
  Package,
  Layers,
  FileText,
  Truck,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

interface OverviewViewProps {
  products: Product[];
  orders: Order[];
}

function orderStatusBadge(status: Order["orderStatus"]) {
  switch (status) {
    case "shipped":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "confirmed":
      return "bg-violet-50 text-violet-700 border-violet-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export function OverviewView({ products, orders }: OverviewViewProps) {
  const totalSalesRevenue = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const activeOrdersCount = orders.filter((o) => o.orderStatus !== "cancelled").length;
  const pendingOrders = orders.filter((o) => o.orderStatus === "pending");
  const confirmedOrders = orders.filter((o) => o.orderStatus === "confirmed");
  const shippedOrders = orders.filter((o) => o.orderStatus === "shipped");
  const deliveredOrders = orders.filter((o) => o.orderStatus === "delivered");
  const cancelledOrders = orders.filter((o) => o.orderStatus === "cancelled");

  const totalOrdersSafe = Math.max(orders.length, 1);
  const statusRows = [
    { label: "Pending", count: pendingOrders.length, barColor: "bg-amber-500", dotColor: "bg-amber-500" },
    { label: "Confirmed", count: confirmedOrders.length, barColor: "bg-violet-500", dotColor: "bg-violet-500" },
    { label: "Shipped", count: shippedOrders.length, barColor: "bg-blue-500", dotColor: "bg-blue-500" },
    { label: "Delivered", count: deliveredOrders.length, barColor: "bg-emerald-500", dotColor: "bg-emerald-500" },
    { label: "Cancelled", count: cancelledOrders.length, barColor: "bg-rose-500", dotColor: "bg-rose-500" },
  ];

  const featuredCount = products.filter((p) => p.isFeatured || p.isBestSeller).length;

  return (
    <div className="space-y-5">
      {/* Compact Header Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Store Dashboard Overview</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time storefront performance, customer checkouts, catalog status, and quick CMS shortcuts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
            <span>View Storefront</span>
          </Link>
          <Link
            href="/secure-panel/orders"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders ({pendingOrders.length} Pending)</span>
          </Link>
        </div>
      </div>

      {/* Rocker-Style 4 KPI Stat Cards with Left Accent Borders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Metric 1: Total Revenue */}
        <div className="bg-white rounded-xl border border-gray-200/80 border-l-4 border-l-emerald-500 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">Total Sales Revenue</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1 truncate">
              {formatPrice(totalSalesRevenue)}
            </p>
            <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>From {activeOrdersCount} active orders</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2: Total Orders */}
        <div className="bg-white rounded-xl border border-gray-200/80 border-l-4 border-l-blue-500 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">Total Orders</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{orders.length}</p>
            <p className="text-[11px] text-gray-500 mt-1">
              {deliveredOrders.length} delivered successfully
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Pending Orders */}
        <div className="bg-white rounded-xl border border-gray-200/80 border-l-4 border-l-amber-500 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">Pending Orders</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{pendingOrders.length}</p>
            <p className="text-[11px] text-gray-500 mt-1">
              Awaiting confirmation / dispatch
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4: Active Products */}
        <div className="bg-white rounded-xl border border-gray-200/80 border-l-4 border-l-violet-500 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">Catalog Products</p>
            <p className="text-2xl font-bold text-violet-600 mt-1">{products.length}</p>
            <p className="text-[11px] text-gray-500 mt-1">
              {featuredCount} featured / bestsellers
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Middle 2-Column Row: Order Summary Breakdown + Quick Management Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Order Fulfillment Breakdown */}
        <div className="xl:col-span-8 bg-white rounded-xl border border-gray-200/80 shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Order Status Breakdown</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Live distribution across {orders.length} total customer orders
              </p>
            </div>
            <Link
              href="/secure-panel/orders"
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4 pt-4 flex-1 flex flex-col justify-center">
            {statusRows.map((row) => {
              const pct = orders.length > 0 ? Math.round((row.count / totalOrdersSafe) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium text-gray-700">
                      <span className={`w-2.5 h-2.5 rounded-full ${row.dotColor}`} />
                      <span>{row.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{row.count}</span>
                      <span className="text-[11px] text-gray-400 w-9 text-right">{pct}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${row.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Quick Management Actions */}
        <div className="xl:col-span-4 bg-white rounded-xl border border-gray-200/80 shadow-xs p-5">
          <div className="pb-4 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900">Quick Management Actions</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Direct shortcuts to store modules</p>
          </div>

          <div className="divide-y divide-gray-100 mt-1">
            <Link
              href="/secure-panel/products"
              className="py-3 flex items-center gap-3 group hover:bg-gray-50/80 -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Manage Products
                </p>
                <p className="text-[11px] text-gray-500 truncate">Upload image, variants & price</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
            </Link>

            <Link
              href="/secure-panel/homepage-cms"
              className="py-3 flex items-center gap-3 group hover:bg-gray-50/80 -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900 group-hover:text-violet-600 transition-colors">
                  Homepage CMS
                </p>
                <p className="text-[11px] text-gray-500 truncate">Carousel slides & announcements</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-violet-500 transition-colors shrink-0" />
            </Link>

            <Link
              href="/secure-panel/pages-cms"
              className="py-3 flex items-center gap-3 group hover:bg-gray-50/80 -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                  Pages & Policies
                </p>
                <p className="text-[11px] text-gray-500 truncate">Contact, Delivery, Return & FAQs</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors shrink-0" />
            </Link>

            <Link
              href="/secure-panel/orders"
              className="py-3 flex items-center gap-3 group hover:bg-gray-50/80 -mx-2 px-2 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                  Customer Orders
                </p>
                <p className="text-[11px] text-gray-500 truncate">{pendingOrders.length} orders awaiting dispatch</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Table: Recent Customer Checkouts */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Recent Customer Checkouts</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Latest customer orders placed via the checkout form.
            </p>
          </div>
          <Link
            href="/secure-panel/orders"
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
          >
            <span>View All ({orders.length}) Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-500 uppercase font-semibold tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-5">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Items / Total</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.slice(0, 6).map((order) => {
                const totalItemsCount = (order.items || []).reduce((acc, item) => acc + (item.quantity || 1), 0);
                const formattedDate = order.createdAt
                  ? new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Recent";

                return (
                  <tr key={order.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-gray-900">
                      #{order.id.slice(-6).toUpperCase()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-800">
                      {order.customer?.fullName || "Guest Customer"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-500">
                      {order.customer?.phone || "-"}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                      <span className="text-[10px] text-gray-400 font-normal ml-1">
                        ({totalItemsCount} items)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 text-[11px] whitespace-nowrap">
                      {formattedDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${orderStatusBadge(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        href="/secure-panel/orders"
                        className="px-2.5 py-1 rounded-md bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-200 text-gray-700 hover:text-blue-600 font-semibold text-[11px] transition-colors"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <ShoppingBag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <span>No customer orders recorded yet.</span>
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
