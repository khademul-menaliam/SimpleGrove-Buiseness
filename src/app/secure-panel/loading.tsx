import React from "react";

export default function SecurePanelLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-6 w-60 bg-neutral-200 rounded-lg" />
          <div className="h-3.5 w-80 max-w-full bg-neutral-200/70 rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-32 bg-neutral-200 rounded-xl" />
          <div className="h-9 w-40 bg-neutral-200 rounded-xl" />
        </div>
      </div>

      {/* 4 Metric Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs flex items-center justify-between"
          >
            <div className="space-y-2 flex-1">
              <div className="h-3 w-28 bg-neutral-200/70 rounded" />
              <div className="h-7 w-28 bg-neutral-200 rounded-lg" />
              <div className="h-3 w-36 bg-neutral-200/60 rounded" />
            </div>
            <div className="w-12 h-12 rounded-2xl bg-neutral-200/80 shrink-0" />
          </div>
        ))}
      </div>

      {/* Quick Management Shortcuts Skeleton */}
      <div className="bg-surface-card p-6 rounded-2xl border border-border-warm shadow-xs space-y-4">
        <div className="h-5 w-44 bg-neutral-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-surface-subtle border border-border-warm flex items-center gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-neutral-200 shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3.5 w-24 bg-neutral-200 rounded" />
                <div className="h-2.5 w-32 bg-neutral-200/60 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders Table Skeleton */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="p-6 border-b border-border-warm flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-48 bg-neutral-200 rounded" />
            <div className="h-3 w-64 bg-neutral-200/60 rounded" />
          </div>
          <div className="h-4 w-28 bg-neutral-200 rounded" />
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-12 bg-neutral-100 rounded-xl flex items-center justify-between px-4 gap-4"
            >
              <div className="h-3.5 w-20 bg-neutral-200 rounded" />
              <div className="h-3.5 w-28 bg-neutral-200 rounded hidden sm:block" />
              <div className="h-3.5 w-24 bg-neutral-200 rounded hidden md:block" />
              <div className="h-3.5 w-16 bg-neutral-200 rounded" />
              <div className="h-6 w-20 bg-neutral-200 rounded-full" />
              <div className="h-3.5 w-12 bg-neutral-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
