import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected daily lifestyle and baby care essentials in your SimpleGrove shopping cart.",
  alternates: {
    canonical: "/cart",
  },
  openGraph: {
    type: "website",
    title: "Shopping Cart | SimpleGrove",
    description: "Review your selected essentials in your SimpleGrove cart.",
    url: "/cart",
  },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
