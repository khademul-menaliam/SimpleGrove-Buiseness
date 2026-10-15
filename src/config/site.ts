/**
 * SimpleGrove - Centralized Brand & Site Configuration
 * All components, metadata, SEO, and layout elements consume this configuration.
 */

export interface SiteConfig {
  name: string;
  nameBn: string;
  tagline: string;
  taglineBn: string;
  description: string;
  descriptionBn: string;
  url: string;
  adminPath: string;
  logo: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  footerLogo: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  favicon: string;
  hotline: string;
  hotlineDisplay: string;
  whatsappNumber: string;
  whatsappUrl: string;
  email: string;
  salesEmail: string;
  address: {
    street: string;
    area: string;
    city: string;
    district: string;
    postalCode?: string;
    country: string;
    formatted: string;
    formattedBn: string;
  };
  currency: {
    code: string;
    symbol: string;
    nameBn: string;
  };
  social: {
    facebook: string;
    instagram: string;
    youtube: string;
    tiktok: string;
  };
  shipping: {
    insideDhakaFee: number;
    outsideDhakaFee: number;
    freeShippingMinQty: number;
    estimatedDeliveryDhaka: string;
    estimatedDeliveryOutside: string;
  };
  coupons: {
    code: string;
    discountType: "fixed" | "percentage";
    discountValue: number;
    minOrderAmount?: number;
    description: string;
  }[];
}

export const siteConfig: SiteConfig = {
  name: "SimpleGrove",
  nameBn: "SimpleGrove",
  tagline: "Daily Essentials Made Safe, Simple & Stylish",
  taglineBn: "Daily Essentials Made Safe, Simple & Stylish",
  description:
    "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep.",
  descriptionBn:
    "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://simplegrove.com",
  adminPath: "/secure-panel",
  logo: {
    src: "/brand/SimpleGrove-header.png",
    alt: "SimpleGrove Logo",
    width: 200,
    height: 60,
  },
  footerLogo: {
    src: "/brand/simplegrove-web-logo.png",
    alt: "SimpleGrove Logo",
    width: 240,
    height: 70,
  },
  favicon: "/favicon.ico",
  hotline: "01640305021",
  hotlineDisplay: "01640305021",
  whatsappNumber: "8801640305021",
  whatsappUrl: "https://wa.me/8801640305021",
  email: "khadimulmanaliam@gmail.com",
  salesEmail: "khadimulmanaliam@gmail.com",
  address: {
    street: "40 Feet Road, Future Town",
    area: "Bosila, Mohammadpur",
    city: "Dhaka",
    district: "Dhaka",
    postalCode: "1207",
    country: "Bangladesh",
    formatted: "40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh",
    formattedBn: "40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh",
  },
  currency: {
    code: "BDT",
    symbol: "৳",
    nameBn: "Taka",
  },
  social: {
    // Only render active links when valid URLs are provided
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  },
  shipping: {
    insideDhakaFee: 80,
    outsideDhakaFee: 150,
    freeShippingMinQty: 3,
    estimatedDeliveryDhaka: "24-48 Hours",
    estimatedDeliveryOutside: "2-4 Days",
  },
  coupons: [
    {
      code: "BAMBOO50",
      discountType: "fixed",
      discountValue: 100,
      description: "৳100 Special Discount",
    },
    {
      code: "ECOFREE",
      discountType: "fixed",
      discountValue: 150,
      description: "Free Nationwide Shipping on 3+ Items",
    },
  ],
};

