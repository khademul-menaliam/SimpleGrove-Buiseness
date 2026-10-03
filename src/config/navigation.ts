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
    title: "Baby Care",
    titleBn: "বেবি কেয়ার",
    href: "/shop?category=baby-care",
  },
  {
    title: "Drinkware",
    titleBn: "ড্রিংকওয়্যার",
    href: "/shop?category=drinkware",
  },
  {
    title: "Smart Living",
    titleBn: "স্মার্ট লিভিং",
    href: "/shop?category=smart-living",
    badge: "হট ডিল",
  },
  {
    title: "Artisan Crafts",
    titleBn: "হস্তশিল্প",
    href: "/shop?category=artisan-handcraft",
    badge: "আপকামিং",
  },
  {
    title: "Fashion",
    titleBn: "ফ্যাশন",
    href: "/shop?category=fashion",
  },
  {
    title: "Contact",
    titleBn: "যোগাযোগ",
    href: "/contact",
  },
];

export const footerNavigation = {
  categories: [
    { title: "Baby Care & Feeding", titleBn: "বেবি কেয়ার ও ফিডিং", href: "/shop?category=baby-care" },
    { title: "Drinkware & Hydration", titleBn: "ড্রিংকওয়্যার ও বোতল", href: "/shop?category=drinkware" },
    { title: "Smart Living & Gadgets", titleBn: "স্মার্ট লিভিং ও গ্যাজেটস", href: "/shop?category=smart-living" },
    { title: "Artisan & Handcrafted", titleBn: "হস্তশিল্প ও ঐতিহ্য", href: "/shop?category=artisan-handcraft" },
    { title: "Fashion & Lifestyle", titleBn: "ফ্যাশন ও লাইফস্টাইল", href: "/shop?category=fashion" },
  ] as FooterNavItem[],
  quickLinks: [
    { title: "Shop All Products", titleBn: "সকল পণ্য ক্যাটালগ", href: "/shop" },
    { title: "Baby Feeding Sets", titleBn: "বেবি ফিডিং কালেকশন", href: "/shop?category=baby-care" },
    { title: "Water Bottles & Flasks", titleBn: "ড্রিংকওয়্যার ও বোতল", href: "/shop?category=drinkware" },
    { title: "Smart Gadgets & Finds", titleBn: "স্মার্ট গ্যাজেট ডিলস", href: "/shop?category=smart-living" },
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
