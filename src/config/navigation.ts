export interface NavItem {
  title: string;
  titleBn?: string;
  href: string;
  badge?: string;
}

export interface FooterNavItem {
  title: string;
  titleBn?: string;
  href: string;
}

export const mainNavigation: NavItem[] = [
  {
    title: "Home",
    titleBn: "Home",
    href: "/",
  },
  {
    title: "Baby Care",
    titleBn: "Baby Care",
    href: "/shop?category=baby-care",
  },
  {
    title: "Drinkware",
    titleBn: "Drinkware",
    href: "/shop?category=drinkware",
  },
  {
    title: "Smart Living",
    titleBn: "Smart Living",
    href: "/shop?category=smart-living",
    badge: "HOT",
  },
  {
    title: "Artisan Crafts",
    titleBn: "Artisan Crafts",
    href: "/shop?category=artisan-handcraft",
    badge: "SOON",
  },
  {
    title: "Fashion",
    titleBn: "Fashion",
    href: "/shop?category=fashion",
  },
  {
    title: "Contact",
    titleBn: "Contact",
    href: "/contact",
  },
];

export const footerNavigation = {
  categories: [
    { title: "Baby Care & Feeding", titleBn: "Baby Care & Feeding", href: "/shop?category=baby-care" },
    { title: "Drinkware & Hydration", titleBn: "Drinkware & Hydration", href: "/shop?category=drinkware" },
    { title: "Smart Living & Gadgets", titleBn: "Smart Living & Gadgets", href: "/shop?category=smart-living" },
    { title: "Artisan & Handcrafted", titleBn: "Artisan & Handcrafted", href: "/shop?category=artisan-handcraft" },
    { title: "Fashion & Lifestyle", titleBn: "Fashion & Lifestyle", href: "/shop?category=fashion" },
  ] as FooterNavItem[],
  quickLinks: [
    { title: "Shop All Products", titleBn: "Shop All Products", href: "/shop" },
    { title: "Baby Feeding Sets", titleBn: "Baby Feeding Sets", href: "/shop?category=baby-care" },
    { title: "Water Bottles & Flasks", titleBn: "Water Bottles & Flasks", href: "/shop?category=drinkware" },
    { title: "Smart Gadgets & Finds", titleBn: "Smart Gadgets & Finds", href: "/shop?category=smart-living" },
    { title: "Track Your Order", titleBn: "Track Your Order", href: "/account" },
    { title: "Contact & Support", titleBn: "Contact & Support", href: "/contact" },
  ] as FooterNavItem[],
  customerService: [
    { title: "Return & Refund Policy", titleBn: "Return & Refund Policy", href: "/return-and-refund" },
    { title: "Delivery & Payment", titleBn: "Delivery & Payment", href: "/delivery-and-payment" },
    { title: "Privacy Policy", titleBn: "Privacy Policy", href: "/privacy-policy" },
    { title: "Terms & Conditions", titleBn: "Terms & Conditions", href: "/terms-and-conditions" },
    { title: "Direct Contact", titleBn: "Direct Contact", href: "/contact" },
  ] as FooterNavItem[],
};
