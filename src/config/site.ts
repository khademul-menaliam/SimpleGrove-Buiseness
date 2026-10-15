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
  nameBn: "SimpleGrove (সিম্পলগ্রোভ)",
  tagline: "Daily Essentials Made Safe, Simple & Stylish",
  taglineBn: "নিরাপদ, সহজ ও প্রিমিয়াম দৈনন্দিন প্রয়োজনীয় লাইফস্টাইল প্রডাক্টস",
  description:
    "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep.",
  descriptionBn:
    "সিম্পলগ্রোভ (SimpleGrove) - নিরাপদ ফুড-গ্রেড বেবি ফিডিং সেট, প্রিমিয়াম ওয়াটার বটল ও ট্রেন্ডিং দৈনন্দিন প্রয়োজনীয় লাইফস্টাইল পণ্য সরাসরি আপনার দোরগোড়ায়।",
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
  hotlineDisplay: "০১৬৪০৩০৫০২১",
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
    formattedBn: "৪০ ফিট রোড, ফিউচার টাউন, বসিলা, মোহাম্মদপুর, ঢাকা, বাংলাদেশ",
  },
  currency: {
    code: "BDT",
    symbol: "৳",
    nameBn: "টাকা",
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
    estimatedDeliveryDhaka: "২-৩ দিন",
    estimatedDeliveryOutside: "৩-৫ দিন",
  },
  coupons: [
    {
      code: "BAMBOO50",
      discountType: "fixed",
      discountValue: 100,
      description: "৳১০০ স্পেশাল ডিসকাউন্ট",
    },
    {
      code: "ECOFREE",
      discountType: "fixed",
      discountValue: 150,
      description: "৩টি বা ততোধিক পণ্যে সারা দেশে ডেলিভারি ছাড়",
    },
  ],
};
