import type { Metadata } from "next";
import { Inter, Playfair_Display, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { defaultSEO } from "@/config/seo";
import { CartProvider } from "@/context/cart-context";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { WhatsAppBubble } from "@/components/layout/whatsapp-bubble";
import { OrganizationJsonLd } from "@/components/seo/structured-data";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali"],
  display: "swap",
});

export const metadata: Metadata = defaultSEO;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${playfair.variable} ${hindSiliguri.variable}`}
    >
      <head>
        <OrganizationJsonLd />
      </head>
      <body className="bg-surface text-on-surface antialiased min-h-screen flex flex-col selection:bg-bamboo-tan selection:text-primary">
        <CartProvider>
          <Header />
          <main className="flex-1 pt-28">{children}</main>
          <CartDrawer />
          <WhatsAppBubble />
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
