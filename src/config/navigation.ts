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
    title: "Categories",
    titleBn: "ক্যাটাগরি",
    href: "/shop#categories",
  },
  {
    title: "Combo Offers",
    titleBn: "কম্বো অফার",
    href: "/shop?category=combo",
    badge: "হট ডিল",
  },
  {
    title: "Flash Sale",
    titleBn: "ফ্ল্যাশ সেল",
    href: "/shop?category=flash-sale",
    badge: "অফার",
  },
  {
    title: "Trending Gadgets",
    titleBn: "ট্রেন্ডিং গ্যাজেট",
    href: "/shop?category=trending",
    badge: "নতুন",
  },
  {
    title: "Contact & Custom",
    titleBn: "যোগাযোগ ও কাস্টম",
    href: "/contact",
  },
];

export const footerNavigation = {
  categories: [
    { titleBn: "বেবি ফিডিং ও কেয়ার সেট", href: "/shop?category=baby-care" },
    { titleBn: "ইনসুলেটেড ওয়াটার বটল", href: "/shop?category=drinkware" },
    { titleBn: "ট্রেন্ডিং ও স্মার্ট গ্যাজেটস", href: "/shop?category=trending" },
    { titleBn: "লাইফস্টাইল ও হোম এক্সেসরিজ", href: "/shop?category=lifestyle" },
  ],
  quickLinks: [
    { titleBn: "সকল পণ্য ক্যাটালগ", href: "/shop" },
    { titleBn: "বেবি ফিডিং কালেকশন", href: "/shop?category=baby-care" },
    { titleBn: "ড্রিংকওয়্যার ও বোতল", href: "/shop?category=drinkware" },
    { titleBn: "স্মার্ট গ্যাজেট ডিলস", href: "/shop?category=trending" },
    { titleBn: "অর্ডার ট্র্যাকিং", href: "/account" },
    { titleBn: "যোগাযোগ ও সহায়তা", href: "/contact" },
  ],
  customerService: [
    { titleBn: "রিটার্ন ও রিফান্ড পলিসি", href: "/return-and-refund" },
    { titleBn: "ডেলিভারি ও পেমেন্ট তথ্য", href: "/delivery-and-payment" },
    { titleBn: "গোপনীয়তা নীতি (Privacy Policy)", href: "/privacy-policy" },
    { titleBn: "ব্যবহারের নিয়মাবলী (Terms)", href: "/terms-and-conditions" },
    { titleBn: "সরাসরি যোগাযোগ", href: "/contact" },
  ],
};
