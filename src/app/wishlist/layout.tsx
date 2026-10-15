import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Saved Wishlist",
  description: "View and manage your saved baby essentials and everyday lifestyle products in your SimpleGrove wishlist.",
  alternates: {
    canonical: "/wishlist",
  },
  openGraph: {
    type: "website",
    title: "My Saved Wishlist | SimpleGrove",
    description: "View and manage your saved products in your SimpleGrove wishlist.",
    url: "/wishlist",
  },
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
