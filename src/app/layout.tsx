import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { defaultSEO } from "@/config/seo";
import { LanguageProvider } from "@/context/language-context";
import { AuthProvider } from "@/context/auth-context";
import { CartProvider } from "@/context/cart-context";
import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { OrganizationJsonLd } from "@/components/seo/structured-data";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

import { cmsService } from "@/services/cms-service";
import { productService } from "@/services/product-service";
import { serializeCategory, serializePublicSiteSettings, serializeAnnouncementBar } from "@/lib/serializers";
import { siteConfig } from "@/config/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsData = await cmsService.getCmsData();
  const settings = cmsData.siteSettings;

  const siteName = settings?.siteName?.en || siteConfig.name;
  const tagline = settings?.tagline?.en || siteConfig.tagline;
  const titleDefault = settings?.seoMetaTitle || `${siteName} | ${tagline}`;
  const description = settings?.seoMetaDescription || siteConfig.description;
  const keywords = settings?.seoKeywords
    ? settings.seoKeywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [
        siteName,
        "Baby Care Products Bangladesh",
        "Baby Feeding Sets and Bottles",
        "Thermal Water Bottles Dhaka",
        "Insulated Tumblers and Flasks",
        "Smart Living Gadgets Dhaka",
        "Home and Lifestyle Essentials Bangladesh",
        "Cash on Delivery Online Shopping",
      ];
  const ogImage =
    settings?.seoOgImage ||
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85";

  return {
    title: {
      default: titleDefault,
      template: `%s | ${siteName}`,
    },
    description,
    keywords,
    authors: [{ name: siteName, url: siteConfig.url }],
    creator: siteName,
    publisher: siteName,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteConfig.url,
      siteName,
      title: titleDefault,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${siteName} - ${tagline}`,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
      images: [ogImage],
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
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categories, cmsData] = await Promise.all([
    productService.getAllCategories(),
    cmsService.getCmsData(),
  ]);
  const serializedCategories = categories.map(serializeCategory);
  const publicSiteSettings = serializePublicSiteSettings(cmsData.siteSettings);
  const announcementBar = serializeAnnouncementBar(cmsData.announcementBar);

  return (
    <html
      lang="en"
      className={inter.variable}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
        <OrganizationJsonLd />
      </head>
      <body className="bg-surface text-on-surface antialiased min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <StoreLayoutShell
                initialCategories={serializedCategories}
                initialSiteSettings={publicSiteSettings}
                initialAnnouncementBar={announcementBar}
              >
                {children}
              </StoreLayoutShell>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
