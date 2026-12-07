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
      return "bg-purple-50 text-purple-700 border-purple-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export function OverviewView({ products, orders }: OverviewViewProps) {
  const totalSalesRevenue = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const pendingOrders = orders.filter((o) => o.orderStatus === "pending");
  const deliveredOrders = orders.filter((o) => o.orderStatus === "delivered");
  const confirmedOrders = orders.filter((o) => o.orderStatus === "confirmed");
  const shippedOrders = orders.filter((o) => o.orderStatus === "shipped");

  return (
    <div className="space-y-8">
      {/* Top Banner Overview */}
      <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-md text-xl font-bold text-primary">Store Dashboard Overview</h2>
          <p className="text-xs text-muted-olive mt-1">
            Real-time storefront performance, customer checkouts, catalog status, and quick CMS shortcuts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-surface-subtle border border-border-warm hover:bg-surface-warm text-primary font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <ExternalLink className="w-4 h-4 text-primary" />
            <span>View Storefront</span>
          </Link>
          <Link
            href="/secure-panel/orders"
            className="px-4 py-2 rounded-xl bg-primary hover:bg-forest-deep text-on-primary font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4 text-on-primary" />
            <span>Orders ({pendingOrders.length} Pending)</span>
          </Link>
        </div>
      </div>

      {/* 4 Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Revenue */}
        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between hover:border-primary/30 transition-all">
          <div>
            <p className="text-[11px] text-muted-olive font-bold uppercase tracking-wider">Total Sales Revenue</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">
              {formatPrice(totalSalesRevenue)}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>From {orders.filter((o) => o.orderStatus !== "cancelled").length} active orders</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Total Orders */}
        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between hover:border-primary/30 transition-all">
          <div>
            <p className="text-[11px] text-muted-olive font-bold uppercase tracking-wider">Total Orders</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{orders.length}</p>
            <p className="text-[11px] text-muted-olive font-semibold mt-0.5">
              {deliveredOrders.length} delivered successfully
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3: Pending Orders */}
        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between hover:border-amber-300 transition-all">
          <div>
            <p className="text-[11px] text-muted-olive font-bold uppercase tracking-wider">Pending Orders</p>
            <p className="font-headline-lg text-2xl font-bold text-amber-600 mt-1">{pendingOrders.length}</p>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">
              Awaiting confirmation / dispatch
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: Active Products */}
        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between hover:border-primary/30 transition-all">
          <div>
            <p className="text-[11px] text-muted-olive font-bold uppercase tracking-wider">Catalog Products</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{products.length}</p>
            <p className="text-[11px] text-muted-olive font-semibold mt-0.5">
              {products.filter((p) => p.isFeatured || p.isBestSeller).length} featured / bestsellers
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Quick Management Shortcuts */}
      <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <h3 className="font-headline-sm text-base font-bold text-primary">Quick Management Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Link
            href="/secure-panel/products"
            className="p-4 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3.5 transition-all shadow-2xs hover:shadow-xs group"
          >
            <div className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5 text-on-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Manage Products</p>
              <p className="text-[11px] text-muted-olive">Upload image, variants & price</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/homepage-cms"
            className="p-4 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3.5 transition-all shadow-2xs hover:shadow-xs group"
          >
            <div className="w-11 h-11 rounded-xl bg-secondary text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Homepage CMS</p>
              <p className="text-[11px] text-muted-olive">Carousel slides & announcements</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/pages-cms"
            className="p-4 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3.5 transition-all shadow-2xs hover:shadow-xs group"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Pages & Policies</p>
              <p className="text-[11px] text-muted-olive">Contact, Delivery, Return & FAQs</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/orders"
            className="p-4 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3.5 transition-all shadow-2xs hover:shadow-xs group"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Customer Orders</p>
              <p className="text-[11px] text-muted-olive">{pendingOrders.length} orders awaiting dispatch</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Orders Overview */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="p-5 border-b border-border-warm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-headline-sm text-base font-bold text-primary">Recent Customer Checkouts</h3>
            <p className="text-xs text-muted-olive">Latest customer orders placed via the checkout form.</p>
          </div>
          <Link
            href="/secure-panel/orders"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1.5"
          >
            <span>View All ({orders.length}) Orders</span>
            <ArrowRight className="w-4 h-4 text-primary" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-bold tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Items / Total</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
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
                  <tr key={order.id} className="hover:bg-surface-subtle/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-primary">#{order.id.slice(-6).toUpperCase()}</td>
                    <td className="py-3.5 px-4 font-semibold text-gray-900">{order.customer?.fullName || "Guest Customer"}</td>
                    <td className="py-3.5 px-4 font-mono text-gray-600">{order.customer?.phone || "-"}</td>
                    <td className="py-3.5 px-4 font-bold text-primary">
                      {formatPrice(order.totalAmount)}
                      <span className="text-[10px] text-muted-olive font-normal ml-1">({totalItemsCount} items)</span>
                    </td>
                    <td className="py-3.5 px-4 text-muted-olive text-[11px]">{formattedDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${orderStatusBadge(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href="/secure-panel/orders"
                        className="px-2.5 py-1 rounded-lg bg-surface-subtle hover:bg-surface-warm border border-border-warm text-primary font-bold text-xs transition-colors"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-olive">
                    <ShoppingBag className="w-8 h-8 text-muted-olive/50 mx-auto mb-2" />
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
