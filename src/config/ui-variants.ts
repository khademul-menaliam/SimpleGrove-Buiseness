/**
 * Central UI Variant Presets for Sections & Product Cards
 *
 * Keeps typography, spacing, and card styling consistent within each context
 * while allowing different pages/sections (Home, Flash Sale, Shop, Related)
 * to have independent scales without global CSS conflicts.
 */

export type ProductCardVariant = "default" | "flash" | "compact";

export const productCardVariants: Record<
  ProductCardVariant,
  {
    card: string;
    imageBox: string;
    body: string;
    title: string;
    price: string;
    comparePrice: string;
    buttonRow: string;
    addBtn: string;
    orderBtn: string;
  }
> = {
  default: {
    card: "rounded-xl sm:rounded-2xl bg-surface-card border border-border-warm hover:border-gray-300 shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200",
    imageBox: "relative aspect-square bg-white border-b border-gray-100 overflow-hidden",
    body: "p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2",
    title:
      "text-[13px] sm:text-sm font-semibold text-ink line-clamp-2 leading-snug group-hover:text-brand transition-colors min-h-[2.25rem] sm:min-h-[2.5rem]",
    price: "text-base sm:text-[17px] font-extrabold tracking-tight text-ink",
    comparePrice: "text-[11px] sm:text-xs text-gray-400 line-through font-medium",
    buttonRow: "pt-2 border-t border-gray-100 flex items-center gap-1.5",
    addBtn: "h-8.5 sm:h-9 px-2 text-[11px] sm:text-xs font-bold",
    orderBtn: "h-8.5 sm:h-9 px-2 text-[11px] sm:text-xs font-bold",
  },
  flash: {
    card: "rounded-xl sm:rounded-2xl bg-surface-card border border-blue-100 hover:border-brand/40 shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200",
    imageBox: "relative aspect-square bg-white border-b border-gray-100 overflow-hidden",
    body: "p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2",
    title:
      "text-[13px] sm:text-sm font-semibold text-ink line-clamp-2 leading-snug group-hover:text-brand transition-colors min-h-[2.25rem] sm:min-h-[2.5rem]",
    price: "text-base sm:text-[17px] font-extrabold tracking-tight text-brand",
    comparePrice: "text-[11px] sm:text-xs text-gray-400 line-through font-medium",
    buttonRow: "pt-2 border-t border-gray-100 flex items-center gap-1.5",
    addBtn: "h-8.5 sm:h-9 px-2 text-[11px] sm:text-xs font-bold",
    orderBtn: "h-8.5 sm:h-9 px-2 text-[11px] sm:text-xs font-bold",
  },
  compact: {
    card: "rounded-xl bg-surface-card border border-border-warm hover:border-gray-300 shadow-2xs hover:shadow-md transition-all duration-200",
    imageBox: "relative aspect-square bg-white border-b border-gray-100 overflow-hidden",
    body: "p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-1.5",
    title:
      "text-xs sm:text-[13px] font-semibold text-ink line-clamp-2 leading-snug group-hover:text-brand transition-colors min-h-[2rem] sm:min-h-[2.25rem]",
    price: "text-sm sm:text-base font-extrabold tracking-tight text-ink",
    comparePrice: "text-[10px] sm:text-[11px] text-gray-400 line-through font-medium",
    buttonRow: "pt-1.5 border-t border-gray-100 flex items-center gap-1.5",
    addBtn: "h-8 px-1.5 text-[11px] font-bold",
    orderBtn: "h-8 px-1.5 text-[11px] font-bold",
  },
};

export type SectionVariant = "default" | "flash" | "compact";

export const sectionVariants: Record<
  SectionVariant,
  {
    container: string;
    header: string;
    title: string;
    subtitle: string;
    viewAll: string;
  }
> = {
  // No outer white box—cards sit directly on the page canvas
  default: {
    container: "",
    header: "flex items-center justify-between gap-3 pb-3 border-b border-gray-200/80",
    title: "text-lg sm:text-xl md:text-[22px] font-extrabold tracking-tight text-ink",
    subtitle: "text-xs sm:text-sm text-ink-muted mt-0.5",
    viewAll:
      "px-3.5 py-1.5 rounded-full border border-border-warm bg-white hover:border-brand hover:text-brand text-xs sm:text-sm font-bold text-ink transition-colors inline-flex items-center gap-1.5 shrink-0 shadow-2xs",
  },
  flash: {
    container: "",
    header:
      "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200/80",
    title: "text-lg sm:text-xl md:text-[22px] font-extrabold tracking-tight text-ink",
    subtitle: "text-xs sm:text-sm text-ink-muted mt-0.5",
    viewAll:
      "px-3.5 py-1.5 rounded-full bg-brand-soft border border-blue-200 hover:bg-brand hover:text-white hover:border-brand text-xs sm:text-sm font-bold text-brand transition-colors inline-flex items-center gap-1.5 shrink-0",
  },
  compact: {
    container: "",
    header: "flex items-center justify-between gap-2 pb-2.5 border-b border-gray-200/80",
    title: "text-base sm:text-lg font-bold tracking-tight text-ink",
    subtitle: "text-xs text-ink-muted mt-0.5",
    viewAll:
      "px-3 py-1 rounded-full border border-border-warm bg-white hover:border-brand hover:text-brand text-xs font-bold text-ink transition-colors inline-flex items-center gap-1 shrink-0",
  },
};
