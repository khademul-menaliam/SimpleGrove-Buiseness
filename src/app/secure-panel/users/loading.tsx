import React from "react";

export default function UsersLoading() {
  return (
    <div className="space-y-6 animate-pulse pb-12">
      {/* Header Banner Skeleton */}
      <div className="bg-surface-card rounded-2xl border border-border-warm p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-6 w-64 bg-neutral-200 rounded-lg" />
          <div className="h-3.5 w-80 max-w-full bg-neutral-200/70 rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-36 bg-neutral-200 rounded-xl" />
          <div className="h-10 w-10 bg-neutral-200 rounded-xl" />
        </div>
      </div>

      {/* 4 Summary Stats Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-surface-card rounded-2xl p-4 border border-border-warm shadow-xs flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-neutral-200/80 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 w-20 bg-neutral-200/70 rounded" />
              <div className="h-6 w-16 bg-neutral-200 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Search Bar Skeleton */}
      <div className="bg-surface-card rounded-2xl border border-border-warm p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="h-10 w-full sm:w-80 bg-neutral-200 rounded-xl" />
        <div className="h-10 w-36 bg-neutral-200 rounded-xl self-end sm:self-auto" />
      </div>

      {/* Customer List Table Skeleton */}
      <div className="bg-surface-card rounded-2xl border border-border-warm shadow-xs overflow-hidden">
        <div className="h-12 bg-neutral-100 border-b border-border-warm" />
        <div className="divide-y divide-border-warm/60">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-neutral-200 shrink-0" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="h-4 w-32 bg-neutral-200 rounded" />
                  <div className="h-3 w-44 bg-neutral-200/60 rounded" />
                </div>
              </div>
              <div className="h-4 w-28 bg-neutral-200 rounded hidden sm:block" />
              <div className="h-6 w-18 bg-neutral-200 rounded-full hidden md:block" />
              <div className="h-4 w-20 bg-neutral-200 rounded text-right" />
              <div className="h-6 w-16 bg-neutral-200 rounded-full" />
              <div className="h-8 w-24 bg-neutral-200 rounded-xl shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
