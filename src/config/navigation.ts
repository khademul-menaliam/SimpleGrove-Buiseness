export interface NavItem {
  title: string;
  href: string;
  badge?: string;
}

export interface FooterNavItem {
  title: string;
  href: string;
}

export const mainNavigation: NavItem[] = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Categories",
    href: "/shop#categories",
  },
  {
    title: "Flash Deals",
    href: "/#flash-sale",
    badge: "HOT",
  },
  {
    title: "Combo Offers",
    href: "/shop?category=combo",
    badge: "SAVE",
  },
  {
    title: "Clearance",
    href: "/shop?category=clearance",
    badge: "SALE",
  },
  {
    title: "Contact Us",
    href: "/contact",
  },
];

export const footerNavigation = {
  categories: [
    { title: "Baby Care & Feeding", href: "/shop?category=baby-care" },
    { title: "Drinkware & Hydration", href: "/shop?category=drinkware" },
    { title: "Smart Living & Gadgets", href: "/shop?category=smart-living" },
    { title: "Artisan & Handcrafted", href: "/shop?category=artisan-handcraft" },
    { title: "Fashion & Lifestyle", href: "/shop?category=fashion" },
  ] as FooterNavItem[],
  quickLinks: [
    { title: "Shop All Products", href: "/shop" },
    { title: "Baby Feeding Sets", href: "/shop?category=baby-care" },
    { title: "Water Bottles & Flasks", href: "/shop?category=drinkware" },
    { title: "Smart Gadgets & Finds", href: "/shop?category=smart-living" },
    { title: "Track Your Order", href: "/account" },
    { title: "Contact & Support", href: "/contact" },
  ] as FooterNavItem[],
  customerService: [
    { title: "Return & Refund Policy", href: "/return-and-refund" },
    { title: "Delivery & Payment", href: "/delivery-and-payment" },
    { title: "Privacy Policy", href: "/privacy-policy" },
    { title: "Terms & Conditions", href: "/terms-and-conditions" },
    { title: "Direct Contact", href: "/contact" },
  ] as FooterNavItem[],
};
