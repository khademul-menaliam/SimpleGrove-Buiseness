import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recently Viewed Products",
  description: "Browse products and daily essentials you have recently inspected on SimpleGrove.",
  alternates: {
    canonical: "/recently-viewed",
  },
  openGraph: {
    type: "website",
    title: "Recently Viewed Products | SimpleGrove",
    description: "Browse products you have recently inspected on SimpleGrove.",
    url: "/recently-viewed",
  },
};

export default function RecentlyViewedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
