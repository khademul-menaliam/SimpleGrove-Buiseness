import { FullCmsData } from "@/types/cms";

export const defaultCmsData: FullCmsData = {
  announcementBar: {
    enabled: true,
    badge: {
      en: "LIMITED TIME OFFER",
      bn: "LIMITED TIME OFFER",
    },
    text: {
      en: "Free Nationwide Delivery on all orders with 3+ items!",
      bn: "Free Nationwide Delivery on all orders with 3+ items!",
    },
    linkText: {
      en: "Shop Now",
      bn: "Shop Now",
    },
    linkUrl: "/shop",
  },
  heroBanner: {
    pillBadge: {
      en: "100% Authentic & Trusted • Free Delivery on Pre-Payment",
      bn: "100% Authentic & Trusted • Free Delivery on Pre-Payment",
    },
    headline: {
      en: "Daily Essentials, Simple & Safe",
      bn: "Daily Essentials, Simple & Safe",
    },
    subHeadline: {
      en: "Curated baby feeding sets, hydration gear & lifestyle essentials with fast nationwide delivery.",
      bn: "Curated baby feeding sets, hydration gear & lifestyle essentials with fast nationwide delivery.",
    },
    primaryCtaText: {
      en: "Shop Baby Feeding",
      bn: "Shop Baby Feeding",
    },
    primaryCtaLink: "/shop?category=baby-care",
    secondaryCtaText: {
      en: "Explore All Products",
      bn: "Explore All Products",
    },
    secondaryCtaLink: "/shop",
    imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "SimpleGrove Daily Essentials",
    cardBadge: {
      en: "PREMIUM COLLECTION",
      bn: "PREMIUM COLLECTION",
    },
    cardTitle: {
      en: "Safe & Modern Lifestyle Care",
      bn: "Safe & Modern Lifestyle Care",
    },
    cardSubtitle: {
      en: "Every product is tested for food safety and long-term durability.",
      bn: "Every product is tested for food safety and long-term durability.",
    },
    metrics: [
      {
        id: "m-1",
        value: { en: "100%", bn: "100%" },
        label: { en: "Authentic & Safe", bn: "Authentic & Safe" },
      },
      {
        id: "m-2",
        value: { en: "Free Shipping", bn: "Free Shipping" },
        label: { en: "On Pre-Payment", bn: "On Pre-Payment" },
      },
      {
        id: "m-3",
        value: { en: "COD Available", bn: "COD Available" },
        label: { en: "Nationwide Delivery", bn: "Nationwide Delivery" },
      },
    ],
  },
  heroSlides: [
    {
      id: "slide-1",
      badge: { en: "✨ NEW ARRIVALS", bn: "✨ NEW ARRIVALS" },
      badgeColor: "bg-secondary text-white",
      title: {
        en: "Smart Living & Everyday Home Gadgets",
        bn: "Smart Living & Everyday Home Gadgets",
      },
      subtitle: {
        en: "Modern lifestyle utilities, smart electronics & premium aesthetic home decor.",
        bn: "Modern lifestyle utilities, smart electronics & premium aesthetic home decor.",
      },
      imageUrl: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1800&q=80",
      ctaText: { en: "Shop All Gadgets", bn: "Shop All Gadgets" },
      ctaLink: "/shop",
      secondaryCtaText: { en: "⚡ Flash Deals", bn: "⚡ Flash Deals" },
      secondaryCtaLink: "/flash-sale",
    },
    {
      id: "slide-2",
      badge: { en: "⭐ PREMIUM QUALITY", bn: "⭐ PREMIUM QUALITY" },
      badgeColor: "bg-secondary text-white",
      title: {
        en: "Ambient Home Decor & Smart Lighting",
        bn: "Ambient Home Decor & Smart Lighting",
      },
      subtitle: {
        en: "Elevate your workspace & living room with minimalist desk setups and ambient lighting.",
        bn: "Elevate your workspace & living room with minimalist desk setups and ambient lighting.",
      },
      imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1800&q=80",
      ctaText: { en: "Explore Decor", bn: "Explore Decor" },
      ctaLink: "/shop?category=home-decor",
      secondaryCtaText: { en: "Shop All", bn: "Shop All" },
      secondaryCtaLink: "/shop",
    },
    {
      id: "slide-3",
      badge: { en: "🔥 FLASH SALE LIVE", bn: "🔥 FLASH SALE LIVE" },
      badgeColor: "bg-secondary text-white",
      title: {
        en: "Audio Gear, Chargers & Daily Tech Essentials",
        bn: "Audio Gear, Chargers & Daily Tech Essentials",
      },
      subtitle: {
        en: "High-performance wireless audio, fast multi-device charging hubs & portable accessories.",
        bn: "High-performance wireless audio, fast multi-device charging hubs & portable accessories.",
      },
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=80",
      ctaText: { en: "Explore Electronics", bn: "Explore Electronics" },
      ctaLink: "/shop?category=electronics",
      secondaryCtaText: { en: "⚡ Flash Deals", bn: "⚡ Flash Deals" },
      secondaryCtaLink: "/flash-sale",
    },
  ],
  trustBadges: [
    {
      id: "trust-1",
      icon: "verified_user",
      title: {
        en: "100% Safe Materials",
        bn: "100% Safe Materials",
      },
      description: {
        en: "Food-grade silicone & BPA-free glass baby care.",
        bn: "Food-grade silicone & BPA-free glass baby care.",
      },
    },
    {
      id: "trust-2",
      icon: "fact_check",
      title: {
        en: "Carefully Tested",
        bn: "Carefully Tested",
      },
      description: {
        en: "Quality-checked products for long-term everyday use.",
        bn: "Quality-checked products for long-term everyday use.",
      },
    },
    {
      id: "trust-3",
      icon: "local_shipping",
      title: {
        en: "Fast & Reliable Delivery",
        bn: "Fast & Reliable Delivery",
      },
      description: {
        en: "Safe packaging & Cash on Delivery directly to hands.",
        bn: "Safe packaging & Cash on Delivery directly to hands.",
      },
    },
    {
      id: "trust-4",
      icon: "support_agent",
      title: {
        en: "Dedicated Support",
        bn: "Dedicated Support",
      },
      description: {
        en: "Quick assistance via WhatsApp & Hotline.",
        bn: "Quick assistance via WhatsApp & Hotline.",
      },
    },
  ],
  featuredSections: [
    {
      id: "sec-baby",
      categorySlug: "baby-care",
      tag: {
        en: "Gentle Care for Little Ones",
        bn: "Gentle Care for Little Ones",
      },
      title: {
        en: "Safe, Mess-Free Baby Feeding Essentials",
        bn: "Safe, Mess-Free Baby Feeding Essentials",
      },
      description: {
        en: "Designed with medical-grade silicone and durable glass to make weaning, feeding, and self-eating easy and safe.",
        bn: "Designed with medical-grade silicone and durable glass to make weaning, feeding, and self-eating easy and safe.",
      },
      ctaText: {
        en: "View All Baby Feeding",
        bn: "View All Baby Feeding",
      },
      ctaLink: "/shop?category=baby-care",
      maxItems: 4,
    },
    {
      id: "sec-hydration",
      categorySlug: "drinkware",
      tag: {
        en: "Stay Refreshed",
        bn: "Stay Refreshed",
      },
      title: {
        en: "Premium Water Bottles for Work, Gym & Travel",
        bn: "Premium Water Bottles for Work, Gym & Travel",
      },
      description: {
        en: "Leakproof, ergonomic, and built to keep your drinks fresh and at the ideal temperature all day long.",
        bn: "Leakproof, ergonomic, and built to keep your drinks fresh and at the ideal temperature all day long.",
      },
      ctaText: {
        en: "Shop Water Bottles",
        bn: "Shop Water Bottles",
      },
      ctaLink: "/shop?category=drinkware",
      maxItems: 4,
    },
    {
      id: "sec-trending",
      categorySlug: "trending",
      tag: {
        en: "Handpicked For You",
        bn: "Handpicked For You",
      },
      title: {
        en: "Smart Gadgets & Trending Finds",
        bn: "Smart Gadgets & Trending Finds",
      },
      description: {
        en: "Useful small gadgets and everyday problem-solvers tested and recommended by our team.",
        bn: "Useful small gadgets and everyday problem-solvers tested and recommended by our team.",
      },
      ctaText: {
        en: "Explore Deals",
        bn: "Explore Deals",
      },
      ctaLink: "/shop?category=trending",
      maxItems: 4,
    },
  ],
  brandPromise: {
    tag: {
      en: "OUR PROMISE",
      bn: "OUR PROMISE",
    },
    title: {
      en: "Quality You Can Rely On Every Day",
      bn: "Quality You Can Rely On Every Day",
    },
    quote: {
      en: "“We believe everyday products shouldn’t be complicated or low-quality. Whether it’s toxin-free feeding sets for your newborn or durable daily essentials, every single item in our store is handpicked for safety, durability, and practicality.”",
      bn: "“We believe everyday products shouldn’t be complicated or low-quality. Whether it’s toxin-free feeding sets for your newborn or durable daily essentials, every single item in our store is handpicked for safety, durability, and practicality.”",
    },
    button1Text: {
      en: "Start Shopping",
      bn: "Start Shopping",
    },
    button1Link: "/shop",
    button2Text: {
      en: "Contact Directly",
      bn: "Contact Directly",
    },
    button2Link: "https://wa.me/8801640305021",
  },
  teaserBanner: {
    enabled: true,
    title: {
      en: "Coming Soon: Handcrafted Decor, Artisan Goods & Boutique Fashion.",
      bn: "Coming Soon: Handcrafted Decor, Artisan Goods & Boutique Fashion.",
    },
    description: {
      en: "Follow us on WhatsApp & social channels to get first access when our artisan and handmade collections drop.",
      bn: "Follow us on WhatsApp & social channels to get first access when our artisan and handmade collections drop.",
    },
    buttonText: {
      en: "Stay Connected",
      bn: "Stay Connected",
    },
    buttonLink: "https://wa.me/8801640305021",
  },
  customerReviews: [
    {
      id: "rev-1",
      name: { en: "Nusrat Jahan", bn: "Nusrat Jahan" },
      location: { en: "Uttara, Dhaka", bn: "Uttara, Dhaka" },
      rating: 5,
      comment: {
        en: "“The baby feeding bowl & spoon set is amazing! Suction is super strong, no spills, and the food-grade silicone is extremely soft.”",
        bn: "“The baby feeding bowl & spoon set is amazing! Suction is super strong, no spills, and the food-grade silicone is extremely soft.”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-28",
    },
    {
      id: "rev-2",
      name: { en: "Asif Iqbal", bn: "Asif Iqbal" },
      location: { en: "Mirpur, Dhaka", bn: "Mirpur, Dhaka" },
      rating: 5,
      comment: {
        en: "“The insulated stainless steel bottle keeps water ice-cold for 18+ hours. Perfect for the gym and daily commute!”",
        bn: "“The insulated stainless steel bottle keeps water ice-cold for 18+ hours. Perfect for the gym and daily commute!”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-25",
    },
    {
      id: "rev-3",
      name: { en: "Farhana Karim", bn: "Farhana Karim" },
      location: { en: "Dhanmondi, Dhaka", bn: "Dhanmondi, Dhaka" },
      rating: 5,
      comment: {
        en: "“Smart LED temperature flask and portable mini blender both work flawlessly. Received in 2 days with cash on delivery.”",
        bn: "“Smart LED temperature flask and portable mini blender both work flawlessly. Received in 2 days with cash on delivery.”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-20",
    },
    {
      id: "rev-4",
      name: { en: "Tanvir Ahmed", bn: "Tanvir Ahmed" },
      location: { en: "Chattogram", bn: "Chattogram" },
      rating: 4,
      comment: {
        en: "“Good packaging and genuine quality products. Delivery was completed in 3 days outside Dhaka.”",
        bn: "“Good packaging and genuine quality products. Delivery was completed in 3 days outside Dhaka.”",
      },
      isVerified: true,
      featured: false,
      date: "2026-09-15",
    },
  ],
  contactPage: {
    badge: {
      en: "Safe, Verified & Premium Everyday Essentials",
      bn: "Safe, Verified & Premium Everyday Essentials",
    },
    title: {
      en: "Get in Touch with Our Customer Care Team",
      bn: "Get in Touch with Our Customer Care Team",
    },
    subtitle: {
      en: "Have questions about our baby feeding gear, water bottles, or orders? We are here to assist you through hotline, WhatsApp chat, and direct email.",
      bn: "Have questions about our baby feeding gear, water bottles, or orders? We are here to assist you through hotline, WhatsApp chat, and direct email.",
    },
    responseTime: {
      en: "Within 1 - 2 Hours",
      bn: "Within 1 - 2 Hours",
    },
    // Card 1: Hotline
    hotlineBadge: {
      en: "Hotline Support",
      bn: "Hotline Support",
    },
    hotlineTitle: {
      en: "Call Directly",
      bn: "Call Directly",
    },
    hotlineSubtitle: {
      en: "Speak directly with our customer support for inquiries or order confirmations.",
      bn: "Speak directly with our customer support for inquiries or order confirmations.",
    },
    hotlineHours: {
      en: "9:00 AM - 10:00 PM (Daily)",
      bn: "9:00 AM - 10:00 PM (Daily)",
    },
    // Card 2: WhatsApp
    whatsappBadge: {
      en: "Instant Assistance",
      bn: "Instant Assistance",
    },
    whatsappTitle: {
      en: "WhatsApp Chat",
      bn: "WhatsApp Chat",
    },
    whatsappSubtitle: {
      en: "Chat with us directly on WhatsApp for product details, photos, and tracking.",
      bn: "Chat with us directly on WhatsApp for product details, photos, and tracking.",
    },
    whatsappButtonText: {
      en: "Chat on WhatsApp",
      bn: "Chat on WhatsApp",
    },
    // Card 3: Address & Warehouse
    addressBadge: {
      en: "Office & Dispatch",
      bn: "Office & Dispatch",
    },
    addressTitle: {
      en: "Office & Warehouse",
      bn: "Office & Warehouse",
    },
    addressLocationTag: {
      en: "Dhaka, Bangladesh",
      bn: "Dhaka, Bangladesh",
    },
    // Card 4: Email Support
    emailBadge: {
      en: "Email Support",
      bn: "Email Support",
    },
    emailTitle: {
      en: "Send an Email",
      bn: "Send an Email",
    },
    emailSubtitle: {
      en: "For business collaborations, bulk queries, or customer support.",
      bn: "For business collaborations, bulk queries, or customer support.",
    },
    emailTag: {
      en: "Sales & Direct Inquiries",
      bn: "Sales & Direct Inquiries",
    },
    faqsTitle: {
      en: "Frequently Asked Questions",
      bn: "Frequently Asked Questions",
    },
    faqs: [
      {
        id: "faq-1",
        question: {
          en: "How long does delivery take?",
          bn: "How long does delivery take?",
        },
        answer: {
          en: "Inside Dhaka: 24 to 48 hours. Outside Dhaka: 2 to 4 working days.",
          bn: "Inside Dhaka: 24 to 48 hours. Outside Dhaka: 2 to 4 working days.",
        },
      },
      {
        id: "faq-2",
        question: {
          en: "Can I inspect the parcel on delivery?",
          bn: "Can I inspect the parcel on delivery?",
        },
        answer: {
          en: "Yes, you can check the item in front of the delivery partner before making payment.",
          bn: "Yes, you can check the item in front of the delivery partner before making payment.",
        },
      },
      {
        id: "faq-3",
        question: {
          en: "Are the baby feeding products food-grade safe?",
          bn: "Are the baby feeding products food-grade safe?",
        },
        answer: {
          en: "100% yes. All our baby feeding sets and bottles are BPA-free, toxin-free, and tested for high-temperature sterilization.",
          bn: "100% yes. All our baby feeding sets and bottles are BPA-free, toxin-free, and tested for high-temperature sterilization.",
        },
      },
    ],
  },
  deliveryPaymentPage: {
    title: {
      en: "Delivery & Payment Information",
      bn: "Delivery & Payment Information",
    },
    insideDhakaTitle: {
      en: "Inside Dhaka Delivery",
      bn: "Inside Dhaka Delivery",
    },
    insideDhakaTimeline: {
      en: "24 - 48 Hours",
      bn: "24 - 48 Hours",
    },
    insideDhakaFee: 80,
    outsideDhakaTitle: {
      en: "Outside Dhaka (All Bangladesh)",
      bn: "Outside Dhaka (All Bangladesh)",
    },
    outsideDhakaTimeline: {
      en: "2 - 4 Working Days",
      bn: "2 - 4 Working Days",
    },
    outsideDhakaFee: 150,
    promoNotice: {
      en: "Special Promotion: Free nationwide delivery on orders containing 3 or more items or pre-payment via bKash/Nagad!",
      bn: "Special Promotion: Free nationwide delivery on orders containing 3 or more items or pre-payment via bKash/Nagad!",
    },
    paymentMethodsTitle: {
      en: "Available Payment Methods",
      bn: "Available Payment Methods",
    },
    paymentMethodsSubtitle: {
      en: "We offer 100% secure, transparent, and flexible payment options across Bangladesh.",
      bn: "We offer 100% secure, transparent, and flexible payment options across Bangladesh.",
    },
    paymentMethods: [
      {
        id: "pm-1",
        icon: "payments",
        badge: {
          en: "Most Popular",
          bn: "Most Popular",
        },
        title: {
          en: "Cash on Delivery (COD)",
          bn: "Cash on Delivery (COD)",
        },
        content: {
          en: "Pay the full amount in cash after inspecting the parcel at your doorstep anywhere in Bangladesh. No advance required.",
          bn: "Pay the full amount in cash after inspecting the parcel at your doorstep anywhere in Bangladesh. No advance required.",
        },
        instruction: {
          en: "Have exact cash ready at the time of delivery.",
          bn: "Have exact cash ready at the time of delivery.",
        },
      },
      {
        id: "pm-2",
        icon: "account_balance_wallet",
        badge: {
          en: "Instant & Free Shipping",
          bn: "Instant & Free Shipping",
        },
        title: {
          en: "bKash / Nagad / Rocket Mobile Banking",
          bn: "bKash / Nagad / Rocket Mobile Banking",
        },
        content: {
          en: "Pre-pay conveniently through your personal bKash, Nagad, or Rocket account. Enjoy instant order dispatch and special pre-payment free shipping perks.",
          bn: "Pre-pay conveniently through your personal bKash, Nagad, or Rocket account. Enjoy instant order dispatch and special pre-payment free shipping perks.",
        },
        instruction: {
          en: "Reference order ID during payment transfer.",
          bn: "Reference order ID during payment transfer.",
        },
      },
      {
        id: "pm-3",
        icon: "credit_card",
        badge: {
          en: "Visa / Mastercard / AMEX",
          bn: "Visa / Mastercard / AMEX",
        },
        title: {
          en: "Debit & Credit Cards",
          bn: "Debit & Credit Cards",
        },
        content: {
          en: "Pay securely with any local or international Visa, Mastercard, or American Express card protected by 256-bit SSL encryption.",
          bn: "Pay securely with any local or international Visa, Mastercard, or American Express card protected by 256-bit SSL encryption.",
        },
        instruction: {
          en: "Supports 3D Secure OTP verification.",
          bn: "Supports 3D Secure OTP verification.",
        },
      },
      {
        id: "pm-4",
        icon: "account_balance",
        badge: {
          en: "For Bulk & Corporate",
          bn: "For Bulk & Corporate",
        },
        title: {
          en: "Direct Bank Transfer",
          bn: "Direct Bank Transfer",
        },
        content: {
          en: "Available for corporate gifting, wholesale purchases, and custom orders with official VAT invoice and receipt.",
          bn: "Available for corporate gifting, wholesale purchases, and custom orders with official VAT invoice and receipt.",
        },
        instruction: {
          en: "Contact our accounts hotline for banking details.",
          bn: "Contact our accounts hotline for banking details.",
        },
      },
    ],
  },
  termsPage: {
    title: {
      en: "Terms & Conditions",
      bn: "Terms & Conditions",
    },
    subtitle: {
      en: "Please review the terms of service governing purchases and browsing on SimpleGrove.",
      bn: "Please review the terms of service governing purchases and browsing on SimpleGrove.",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "term-1",
        title: {
          en: "1. Orders & Pricing",
          bn: "1. Orders & Pricing",
        },
        content: {
          en: "All product prices displayed on the store are in Bangladeshi Taka (BDT) and inclusive of applicable standard charges unless explicitly stated.",
          bn: "All product prices displayed on the store are in Bangladeshi Taka (BDT) and inclusive of applicable standard charges unless explicitly stated.",
        },
      },
      {
        id: "term-2",
        title: {
          en: "2. Delivery & Acceptance",
          bn: "2. Delivery & Acceptance",
        },
        content: {
          en: "Customers are kindly requested to verify the parcel upon arrival. In case of any visible defect or wrong item, please notify the hotline immediately.",
          bn: "Customers are kindly requested to verify the parcel upon arrival. In case of any visible defect or wrong item, please notify the hotline immediately.",
        },
      },
    ],
  },
  privacyPage: {
    title: {
      en: "Privacy Policy",
      bn: "Privacy Policy",
    },
    subtitle: {
      en: "Your personal data is safe with us. We never sell or share customer contact details.",
      bn: "Your personal data is safe with us. We never sell or share customer contact details.",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "priv-1",
        title: {
          en: "Data Collection & Security",
          bn: "Data Collection & Security",
        },
        content: {
          en: "We only collect necessary information such as name, phone number, and delivery address strictly to process and ship your orders accurately.",
          bn: "We only collect necessary information such as name, phone number, and delivery address strictly to process and ship your orders accurately.",
        },
      },
    ],
  },
  returnRefundPage: {
    title: {
      en: "Return & Refund Policy",
      bn: "Return & Refund Policy",
    },
    subtitle: {
      en: "Easy, hassle-free 7-day returns for damaged or incorrect items.",
      bn: "Easy, hassle-free 7-day returns for damaged or incorrect items.",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "ret-1",
        title: {
          en: "7-Day Return Guarantee",
          bn: "7-Day Return Guarantee",
        },
        content: {
          en: "If you receive a defective or mismatched product, notify us within 7 days of delivery for a full replacement or refund.",
          bn: "If you receive a defective or mismatched product, notify us within 7 days of delivery for a full replacement or refund.",
        },
      },
    ],
  },
  notFoundPage: {
    badge: {
      en: "404 - PAGE NOT FOUND",
      bn: "404 - PAGE NOT FOUND",
    },
    title: {
      en: "Oops! We couldn't find that page.",
      bn: "Oops! We couldn't find that page.",
    },
    subtitle: {
      en: "The product or page you are looking for might have been moved, removed, or does not exist. Explore our trending daily essentials below.",
      bn: "The product or page you are looking for might have been moved, removed, or does not exist. Explore our trending daily essentials below.",
    },
    primaryButtonText: {
      en: "Back to Home",
      bn: "Back to Home",
    },
    primaryButtonLink: "/",
    secondaryButtonText: {
      en: "Explore Shop",
      bn: "Explore Shop",
    },
    secondaryButtonLink: "/shop",
  },
  siteSettings: {
    siteName: {
      en: "SimpleGrove",
      bn: "SimpleGrove",
    },
    tagline: {
      en: "Daily Essentials Made Safe, Simple & Stylish",
      bn: "Daily Essentials Made Safe, Simple & Stylish",
    },
    hotline: "01640305021",
    whatsappNumber: "8801640305021",
    email: "khadimulmanaliam@gmail.com",
    salesEmail: "khadimulmanaliam@gmail.com",
    streetAddress: "40 Feet Road, Future Town, Bosila, Mohammadpur",
    city: "Dhaka",
    country: "Bangladesh",
    address: {
      en: "40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh",
      bn: "40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh",
    },
    insideDhakaFee: 80,
    outsideDhakaFee: 150,
    freeShippingMinQty: 3,
    enableFreeShipping: false,
    metaPixelId: "",
    enableMetaPixel: true,
    googleAnalyticsId: "",
    enableGoogleAnalytics: true,
    googleTagManagerId: "",
    enableGoogleTagManager: false,
    tiktokPixelId: "",
    enableTiktokPixel: false,
    seoMetaTitle: "SimpleGrove | Daily Essentials Made Safe, Simple & Stylish",
    seoMetaDescription: "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered to your doorstep.",
    seoKeywords: "SimpleGrove, Baby Care Products Bangladesh, Baby Feeding Sets, Thermal Water Bottles Dhaka, Insulated Tumblers, Smart Living Gadgets",
    seoOgImage: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85",
  },
  updatedAt: new Date().toISOString(),
};

