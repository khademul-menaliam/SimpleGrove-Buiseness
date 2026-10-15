"use client";

import React from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { Order } from "@/types/order";
import { formatPrice } from "@/lib/utils";

interface OverviewViewProps {
  products: Product[];
  orders: Order[];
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

export function OverviewView({ products, orders }: OverviewViewProps) {
  const totalSalesRevenue = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const pendingOrdersCount = orders.filter((o) => o.orderStatus === "pending").length;

  return (
    <div className="space-y-8">
      {/* Quick Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-olive font-semibold uppercase">Total Sales Revenue</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">
              {formatPrice(totalSalesRevenue)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-success-leaf/10 text-success-leaf flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">payments</span>
          </div>
        </div>

        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-olive font-semibold uppercase">Total Orders</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{orders.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">shopping_cart</span>
          </div>
        </div>

        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-olive font-semibold uppercase">Pending Orders</p>
            <p className="font-headline-lg text-2xl font-bold text-amber-600 mt-1">{pendingOrdersCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">pending_actions</span>
          </div>
        </div>

        <div className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-olive font-semibold uppercase">Live Catalog Products</p>
            <p className="font-headline-lg text-2xl font-bold text-primary mt-1">{products.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">category</span>
          </div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs">
        <h2 className="font-headline-sm text-base font-bold text-primary mb-4">Quick Management Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            href="/secure-panel/products"
            className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">add_box</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Manage Products</p>
              <p className="text-[11px] text-muted-olive">Upload image & pricing</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/homepage-cms"
            className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-bamboo-tan/30 text-wood-brown flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">view_carousel</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Edit Hero Banner</p>
              <p className="text-[11px] text-muted-olive">Bilingual texts & image</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/pages-cms"
            className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-success-leaf/15 text-success-leaf flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">contact_phone</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Contact & FAQ CMS</p>
              <p className="text-[11px] text-muted-olive">Card wordings & hotline</p>
            </div>
          </Link>

          <Link
            href="/secure-panel/orders"
            className="p-3 rounded-xl bg-surface-subtle hover:bg-surface-warm border border-border-warm text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary">Process Orders</p>
              <p className="text-[11px] text-muted-olive">{pendingOrdersCount} awaiting dispatch</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Orders Overview */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="p-5 border-b border-border-warm flex items-center justify-between">
          <div>
            <h3 className="font-headline-sm text-base font-bold text-primary">Recent Customer Orders</h3>
            <p className="text-xs text-muted-olive">Latest customer checkouts from the storefront</p>
          </div>
          <Link
            href="/secure-panel/orders"
            className="text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            View All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-border-warm text-muted-olive uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-4 font-mono font-bold text-primary">{order.id}</td>
                  <td className="py-3 px-4 font-semibold">{order.customer?.fullName || "Guest Customer"}</td>
                  <td className="py-3 px-4 font-mono text-muted-olive">{order.customer?.phone}</td>
                  <td className="py-3 px-4 font-bold text-primary">{formatPrice(order.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${orderStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href="/secure-panel/orders"
                      className="px-2.5 py-1 rounded-lg bg-surface-subtle hover:bg-surface-warm text-primary font-bold text-xs"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-olive">
                    No orders placed yet.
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
