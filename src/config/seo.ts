import { Metadata } from "next";
import { siteConfig } from "./site";

export const defaultSEO: Metadata = {
  title: {
    default: `${siteConfig.name} | ${siteConfig.taglineBn}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.descriptionBn,
  keywords: [
    "SimpleGrove",
    "সিম্পলগ্রোভ",
    "বাঁশের ল্যাম্পশেড",
    "Bamboo Lampshades Bangladesh",
    "Eco friendly decor Dhaka",
    "হ্যান্ডিক্রাফট বাংলাদেশ",
    "বসিলা মোহাম্মদপুর হ্যান্ডিক্রাফট",
    "হাতে বোনা ঝুড়ি",
    "ব্যাম্বু হোম ডেকর",
    "ইকো-ফ্রেন্ডলি লাইটিং",
    "Artisanal cane furniture",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.taglineBn}`,
    description: siteConfig.descriptionBn,
    images: [
      {
        url: siteConfig.logo.src,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.taglineBn}`,
    description: siteConfig.descriptionBn,
    images: [siteConfig.logo.src],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};
