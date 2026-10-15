import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { siteConfig } from "@/config/site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(
  amount: number,
  options?: { showSymbol?: boolean; locale?: string }
): string {
  const { showSymbol = true, locale = "bn-BD" } = options || {};
  const isEn = locale === "en" || locale === "en-US";
  const formattedNumber = new Intl.NumberFormat(isEn ? "en-US" : "bn-BD").format(amount);
  return showSymbol ? `${siteConfig.currency.symbol} ${formattedNumber}` : formattedNumber;
}

export function formatPriceEn(amount: number): string {
  return `${siteConfig.currency.symbol} ${new Intl.NumberFormat("en-US").format(amount)}`;
}

