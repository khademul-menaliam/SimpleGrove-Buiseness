export interface NavItem {
  title: string;
  titleBn: string;
  href: string;
  badge?: string;
}

export interface FooterNavItem {
  title: string;
  titleBn: string;
  href: string;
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
    { title: "Baby Care & Feeding", titleBn: "বেবি ফিডিং ও কেয়ার সেট", href: "/shop?category=baby-care" },
    { title: "Insulated Drinkware", titleBn: "ইনসুলেটেড ওয়াটার বটল", href: "/shop?category=drinkware" },
    { title: "Trending Smart Gadgets", titleBn: "ট্রেন্ডিং ও স্মার্ট গ্যাজেটস", href: "/shop?category=trending" },
    { title: "Lifestyle & Home Finds", titleBn: "লাইফস্টাইল ও হোম এক্সেসরিজ", href: "/shop?category=lifestyle" },
  ] as FooterNavItem[],
  quickLinks: [
    { title: "Shop All Products", titleBn: "সকল পণ্য ক্যাটালগ", href: "/shop" },
    { title: "Baby Feeding Sets", titleBn: "বেবি ফিডিং কালেকশন", href: "/shop?category=baby-care" },
    { title: "Water Bottles & Flasks", titleBn: "ড্রিংকওয়্যার ও বোতল", href: "/shop?category=drinkware" },
    { title: "Smart Gadget Deals", titleBn: "স্মার্ট গ্যাজেট ডিলস", href: "/shop?category=trending" },
    { title: "Track Your Order", titleBn: "অর্ডার ট্র্যাকিং", href: "/account" },
    { title: "Contact & Support", titleBn: "যোগাযোগ ও সহায়তা", href: "/contact" },
  ] as FooterNavItem[],
  customerService: [
    { title: "Return & Refund Policy", titleBn: "রিটার্ন ও রিফান্ড পলিসি", href: "/return-and-refund" },
    { title: "Delivery & Payment", titleBn: "ডেলিভারি ও পেমেন্ট তথ্য", href: "/delivery-and-payment" },
    { title: "Privacy Policy", titleBn: "গোপনীয়তা নীতি (Privacy Policy)", href: "/privacy-policy" },
    { title: "Terms & Conditions", titleBn: "ব্যবহারের নিয়মাবলী (Terms)", href: "/terms-and-conditions" },
    { title: "Direct Contact", titleBn: "সরাসরি যোগাযোগ", href: "/contact" },
  ] as FooterNavItem[],
};
