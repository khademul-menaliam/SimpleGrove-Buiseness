export interface NavItem {
  title: string;
  titleBn: string;
  href: string;
  badge?: string;
}

export const mainNavigation: NavItem[] = [
  {
    title: "Home",
    titleBn: "হোম",
    href: "/",
  },
  {
    title: "Shop All",
    titleBn: "সকল পণ্য",
    href: "/shop",
  },
  {
    title: "Bamboo Lampshades",
    titleBn: "বাঁশের ল্যাম্পশেড",
    href: "/shop?category=lampshade",
  },
  {
    title: "Combo Offers",
    titleBn: "কম্বো অফার",
    href: "/shop?category=combo",
    badge: "হট ডিল",
  },
  {
    title: "Bamboo Vases",
    titleBn: "ব্যাম্বু ফুলদানি",
    href: "/shop?category=vase",
  },
  {
    title: "Racks & Baskets",
    titleBn: "র‍্যাক ও বাস্কেট",
    href: "/shop?category=basket",
  },
  {
    title: "Contact & Custom",
    titleBn: "যোগাযোগ ও কাস্টম",
    href: "/contact",
  },
];

export const footerNavigation = {
  categories: [
    { titleBn: "বাঁশের সিলিং ল্যাম্প", href: "/shop?category=lampshade" },
    { titleBn: "টেবিল ও ওয়াল ল্যাম্প", href: "/shop?category=lampshade" },
    { titleBn: "কম্বো প্যাক অফার", href: "/shop?category=combo" },
    { titleBn: "ব্যাম্বু ফুলদানি কালেকশন", href: "/shop?category=vase" },
    { titleBn: "বাঁশের ট্রে ও ফলঝুড়ি", href: "/shop?category=basket" },
  ],
  quickLinks: [
    { titleBn: "সকল পণ্য ক্যাটালগ", href: "/shop" },
    { titleBn: "পছন্দের তালিকা (Wishlist)", href: "/wishlist" },
    { titleBn: "সম্প্রতি দেখা পণ্য (History)", href: "/recently-viewed" },
    { titleBn: "শপিং কার্ট", href: "/cart" },
    { titleBn: "কাস্টম অর্ডার আবেদন", href: "/contact" },
  ],
  customerService: [
    { titleBn: "রিটার্ন ও রিফান্ড পলিসি", href: "/return-and-refund" },
    { titleBn: "ডেলিভারি ও পেমেন্ট তথ্য", href: "/delivery-and-payment" },
    { titleBn: "গোপনীয়তা নীতি (Privacy Policy)", href: "/privacy-policy" },
    { titleBn: "ব্যবহারের নিয়মাবলী (Terms)", href: "/terms-and-conditions" },
    { titleBn: "সরাসরি যোগাযোগ", href: "/contact" },
  ],
};

