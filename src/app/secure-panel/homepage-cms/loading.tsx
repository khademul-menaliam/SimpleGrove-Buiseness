import React from "react";

export default function HomepageCmsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-card p-5 rounded-2xl border border-border-warm shadow-xs">
        <div className="space-y-2">
          <div className="h-6 w-52 bg-neutral-200 rounded-lg" />
          <div className="h-3.5 w-96 max-w-full bg-neutral-200/70 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-28 bg-neutral-200 rounded-xl" />
          <div className="h-9 w-36 bg-neutral-200 rounded-xl" />
        </div>
      </div>

      {/* Sub-tab Navigation Skeleton */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-44 bg-neutral-200 rounded-xl shrink-0" />
        ))}
      </div>

      {/* Hero Slides Editor Skeleton */}
      <div className="space-y-5">
        <div className="flex items-center justify-between bg-surface-card p-4 rounded-xl border border-border-warm">
          <div className="h-4 w-40 bg-neutral-200 rounded" />
          <div className="h-8 w-32 bg-neutral-200 rounded-xl" />
        </div>

        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-surface-card rounded-2xl border border-border-warm p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-warm">
              <div className="h-5 w-36 bg-neutral-200 rounded" />
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-lg bg-neutral-200" />
                <div className="w-8 h-8 rounded-lg bg-neutral-200" />
                <div className="w-8 h-8 rounded-lg bg-neutral-200" />
              </div>
            </div>

            {/* Small Compact Image Skeleton */}
            <div className="p-3.5 bg-neutral-100 rounded-xl flex flex-col sm:flex-row items-center gap-4">
              <div className="w-36 h-20 bg-neutral-200 rounded-lg shrink-0" />
              <div className="flex-1 w-full space-y-2">
                <div className="flex justify-between">
                  <div className="h-3.5 w-28 bg-neutral-200 rounded" />
                  <div className="h-7 w-28 bg-neutral-200 rounded-lg" />
                </div>
                <div className="h-7 w-full bg-neutral-200 rounded-lg" />
              </div>
            </div>

            {/* Fields Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="h-9 bg-neutral-100 rounded-xl" />
              <div className="h-9 bg-neutral-100 rounded-xl" />
            </div>
            <div className="h-9 bg-neutral-100 rounded-xl" />
            <div className="h-14 bg-neutral-100 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
