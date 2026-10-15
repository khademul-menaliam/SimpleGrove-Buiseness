import { FullCmsData } from "@/types/cms";

export const defaultCmsData: FullCmsData = {
  announcementBar: {
    enabled: true,
    badge: {
      en: "LIMITED TIME OFFER",
      bn: "বিশেষ অফার",
    },
    text: {
      en: "Free Nationwide Delivery on all orders with 3+ items!",
      bn: "৩টি বা তার বেশি পণ্য অর্ডারে সারা দেশে ফ্রি ডেলিভারি!",
    },
    linkText: {
      en: "Shop Now",
      bn: "অর্ডার করুন",
    },
    linkUrl: "/shop",
  },
  heroBanner: {
    pillBadge: {
      en: "100% Authentic & Trusted • Free Delivery on Pre-Payment",
      bn: "১০০% Authentic & Trusted • প্রি-পেমেন্টে ফ্রি ডেলিভারি",
    },
    headline: {
      en: "Daily Essentials Made Safe, Simple & Stylish.",
      bn: "নিরাপদ, সহজ ও আধুনিক দৈনন্দিন লাইফস্টাইল পণ্য।",
    },
    subHeadline: {
      en: "Thoughtfully curated baby feeding sets, premium hydration gear, and everyday lifestyle finds delivered directly to your doorstep.",
      bn: "বাচ্চাদের নিরাপদ ফিডিং সেট, প্রিমিয়াম পানির বোতল ও প্রয়োজনীয় লাইফস্টাইল গ্যাজেট পৌঁছে দিচ্ছি আপনার দোরগোড়ায়।",
    },
    primaryCtaText: {
      en: "Shop Baby Feeding",
      bn: "বেবি ফিডিং পণ্য দেখুন",
    },
    primaryCtaLink: "/shop?category=baby-care",
    secondaryCtaText: {
      en: "Explore All Products",
      bn: "সকল পণ্য দেখুন",
    },
    secondaryCtaLink: "/shop",
    imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "SimpleGrove Daily Essentials",
    cardBadge: {
      en: "PREMIUM COLLECTION",
      bn: "প্রিমিয়াম কালেকশন",
    },
    cardTitle: {
      en: "Safe & Modern Lifestyle Care",
      bn: "নিরাপদ ও আধুনিক লাইফস্টাইল কেয়ার",
    },
    cardSubtitle: {
      en: "Every product is tested for food safety and long-term durability.",
      bn: "প্রতিটি পণ্য খাদ্য-নিরাপত্তা ও দীর্ঘস্থায়ী ব্যবহারের জন্য পরীক্ষিত।",
    },
    metrics: [
      {
        id: "m-1",
        value: { en: "100%", bn: "১০০%" },
        label: { en: "Authentic & Safe", bn: "অথেনটিক ও সেফ" },
      },
      {
        id: "m-2",
        value: { en: "Free Shipping", bn: "ফ্রি শিপিং" },
        label: { en: "On Pre-Payment", bn: "প্রি-পেমেন্ট অর্ডারে" },
      },
      {
        id: "m-3",
        value: { en: "COD Available", bn: "ক্যাশ অন" },
        label: { en: "Nationwide Delivery", bn: "ডেলিভারি সুবিধা" },
      },
    ],
  },
  trustBadges: [
    {
      id: "trust-1",
      icon: "verified_user",
      title: {
        en: "100% Safe Materials",
        bn: "১০০% নিরাপদ উপকরণ",
      },
      description: {
        en: "Food-grade silicone & BPA-free glass baby care.",
        bn: "ফুড-গ্রেড সিলিকন ও বিপিএ-মুক্ত উপাদান।",
      },
    },
    {
      id: "trust-2",
      icon: "fact_check",
      title: {
        en: "Carefully Tested",
        bn: "গুণগত মান পরীক্ষিত",
      },
      description: {
        en: "Quality-checked products for long-term everyday use.",
        bn: "দীর্ঘস্থায়ী ও নির্ভরযোগ্য ব্যবহারের উপযোগী।",
      },
    },
    {
      id: "trust-3",
      icon: "local_shipping",
      title: {
        en: "Fast & Reliable Delivery",
        bn: "দ্রুত ও নিরাপদ ডেলিভারি",
      },
      description: {
        en: "Safe packaging & Cash on Delivery directly to hands.",
        bn: "সতর্ক প্যাকেজিং ও সারাদেশে ক্যাশ অন ডেলিভারি।",
      },
    },
    {
      id: "trust-4",
      icon: "support_agent",
      title: {
        en: "Dedicated Support",
        bn: "গ্রাহক সেবা ও সহায়তা",
      },
      description: {
        en: "Quick assistance via WhatsApp & Hotline.",
        bn: "হটলাইন ও হোয়াটসঅ্যাপে সার্বক্ষণিক সহযোগিতা।",
      },
    },
  ],
  featuredSections: [
    {
      id: "sec-baby",
      categorySlug: "baby-care",
      tag: {
        en: "Gentle Care for Little Ones",
        bn: "ছোটদের যত্ন ও পুষ্টি",
      },
      title: {
        en: "Safe, Mess-Free Baby Feeding Essentials",
        bn: "নিরাপদ ও সহজে ব্যবহারযোগ্য বেবি ফিডিং সামগ্রী",
      },
      description: {
        en: "Designed with medical-grade silicone and durable glass to make weaning, feeding, and self-eating easy and safe.",
        bn: "ফুড-গ্রেড সিলিকন ও নিরাপদ গ্লাসে তৈরি বাটি, চামচ ও ফিডার সেট যা শিশুর প্রথম খাবারকে করে তোলে আনন্দময় ও নিরাপদ।",
      },
      ctaText: {
        en: "View All Baby Feeding",
        bn: "সকল বেবি ফিডিং আইটেম দেখুন",
      },
      ctaLink: "/shop?category=baby-care",
      maxItems: 4,
    },
    {
      id: "sec-hydration",
      categorySlug: "drinkware",
      tag: {
        en: "Stay Refreshed",
        bn: "সুস্থ থাকুন প্রতিদিন",
      },
      title: {
        en: "Premium Water Bottles for Work, Gym & Travel",
        bn: "অফিস, জিম ও ট্রাভেলের জন্য প্রিমিয়াম ওয়াটার বোতল",
      },
      description: {
        en: "Leakproof, ergonomic, and built to keep your drinks fresh and at the ideal temperature all day long.",
        bn: "লিকপ্রুফ, দীর্ঘস্থায়ী এবং পানিকে দীর্ঘক্ষণ আদর্শ তাপমাত্রায় ধরে রাখার সেরা সমাধান।",
      },
      ctaText: {
        en: "Shop Water Bottles",
        bn: "ওয়াটার বোতল কালেকশন",
      },
      ctaLink: "/shop?category=drinkware",
      maxItems: 4,
    },
    {
      id: "sec-trending",
      categorySlug: "trending",
      tag: {
        en: "Handpicked For You",
        bn: "আপনার জন্য বাছাইকৃত",
      },
      title: {
        en: "Smart Gadgets & Trending Finds",
        bn: "স্মার্ট গ্যাজেট ও ট্রেন্ডিং লাইফস্টাইল পণ্য",
      },
      description: {
        en: "Useful small gadgets and everyday problem-solvers tested and recommended by our team.",
        bn: "দৈনন্দিন জীবনকে সহজ ও আরামদায়ক করতে আমাদের টিমের পরীক্ষিত দরকারি ছোট গ্যাজেট।",
      },
      ctaText: {
        en: "Explore Deals",
        bn: "অফার ও ডিল দেখুন",
      },
      ctaLink: "/shop?category=trending",
      maxItems: 4,
    },
  ],
  brandPromise: {
    tag: {
      en: "OUR PROMISE",
      bn: "আমাদের অঙ্গীকার",
    },
    title: {
      en: "Quality You Can Rely On Every Day",
      bn: "যে মানে আপনি প্রতিদিন নির্ভর করতে পারেন",
    },
    quote: {
      en: "“We believe everyday products shouldn’t be complicated or low-quality. Whether it’s toxin-free feeding sets for your newborn or durable daily essentials, every single item in our store is handpicked for safety, durability, and practicality.”",
      bn: "“আমরা বিশ্বাস করি দৈনন্দিন ব্যবহার্য পণ্য যেমন নিরাপদ হওয়া উচিত, তেমনি হওয়া উচিত টেকসই ও আকর্ষণীয়। আপনার শিশুর প্রথম ফিডিং সেট থেকে শুরু করে নিত্যদিনের লাইফস্টাইল প্রয়োজনীয় প্রতিটি পণ্যই আমরা বেছে নিই সর্বোচ্চ গুণমান নিশ্চিত করে।”",
    },
    button1Text: {
      en: "Start Shopping",
      bn: "শপিং শুরু করুন",
    },
    button1Link: "/shop",
    button2Text: {
      en: "Contact Directly",
      bn: "সরাসরি যোগাযোগ করুন",
    },
    button2Link: "https://wa.me/8801640305021",
  },
  teaserBanner: {
    enabled: true,
    title: {
      en: "Coming Soon: Handcrafted Decor, Artisan Goods & Boutique Fashion.",
      bn: "শীঘ্রই আসছে: হস্তশিল্প, কারুশিল্প সামগ্রী ও বুটিক ফ্যাশন।",
    },
    description: {
      en: "Follow us on WhatsApp & social channels to get first access when our artisan and handmade collections drop.",
      bn: "আমাদের ঐতিহ্যবাহী হস্তশিল্প ও নতুন কালেকশন উন্মুক্ত হওয়ার সাথে সাথে আপডেট পেতে যুক্ত থাকুন।",
    },
    buttonText: {
      en: "Stay Connected",
      bn: "যুক্ত থাকুন",
    },
    buttonLink: "https://wa.me/8801640305021",
  },
  customerReviews: [
    {
      id: "rev-1",
      name: { en: "Nusrat Jahan", bn: "নুসরাত জাহান" },
      location: { en: "Uttara, Dhaka", bn: "উত্তরা, ঢাকা" },
      rating: 5,
      comment: {
        en: "“The baby feeding bowl & spoon set is amazing! Suction is super strong, no spills, and the food-grade silicone is extremely soft.”",
        bn: "“বেবি ফিডিং বোল ও চামচ সেটটি দারুণ! বাটি টেবিল থেকে উল্টে পড়ার কোনো ভয় নেই। সিলিকন কোয়ালিটি সত্যিই ফুড-গ্রেড এবং সফট।”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-28",
    },
    {
      id: "rev-2",
      name: { en: "Asif Iqbal", bn: "আসিফ ইকবাল" },
      location: { en: "Mirpur, Dhaka", bn: "মিরপুর, ঢাকা" },
      rating: 5,
      comment: {
        en: "“The insulated stainless steel bottle keeps water ice-cold for 18+ hours. Perfect for the gym and daily commute!”",
        bn: "“ইনসুলেটেড বোতলটি সত্যিই সারাদিন পানি বরফ ঠান্ডা রাখে। জিম এবং অফিসের জন্য নিখুঁত পছন্দ।”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-25",
    },
    {
      id: "rev-3",
      name: { en: "Farhana Karim", bn: "ফারহানা করিম" },
      location: { en: "Dhanmondi, Dhaka", bn: "ধানমন্ডি, ঢাকা" },
      rating: 5,
      comment: {
        en: "“Smart LED temperature flask and portable mini blender both work flawlessly. Received in 2 days with cash on delivery.”",
        bn: "“স্মার্ট টেম্পারেচার ফ্লাস্ক ও পোর্টেবল ব্লেন্ডার দুটোই দারুণ কার্যকর। ক্যাশ অন ডেলিভারিতে ২ দিনেই হাতে পেয়েছি।”",
      },
      isVerified: true,
      featured: true,
      date: "2026-09-20",
    },
    {
      id: "rev-4",
      name: { en: "Tanvir Ahmed", bn: "তানভীর আহমেদ" },
      location: { en: "Chattogram", bn: "চট্টগ্রাম" },
      rating: 4,
      comment: {
        en: "“Good packaging and genuine quality products. Delivery was completed in 3 days outside Dhaka.”",
        bn: "“খুব ভালো প্যাকেজিং এবং জেনুইন কোয়ালিটি। ঢাকার বাইরে ৩ দিনের মধ্যে ডেলিভারি পেয়েছি।”",
      },
      isVerified: true,
      featured: false,
      date: "2026-09-15",
    },
  ],
  contactPage: {
    badge: {
      en: "Safe, Verified & Premium Everyday Essentials",
      bn: "১০০% নিরাপদ ও পরীক্ষিত লাইফস্টাইল পণ্য",
    },
    title: {
      en: "Get in Touch with Our Customer Care Team",
      bn: "আমাদের সাথে যোগাযোগ করুন এবং সরাসরি সহায়তা গ্রহণ করুন",
    },
    subtitle: {
      en: "Have questions about our baby feeding gear, water bottles, or orders? We are here to assist you through hotline, WhatsApp chat, and direct email.",
      bn: "আমাদের বেবি ফিডিং পণ্য, ওয়াটার বোতল কিংবা অর্ডার সংক্রান্ত যেকোনো তথ্যের জন্য আমাদের হটলাইন, হোয়াটসঅ্যাপ চ্যাট এবং ইমেইলে সরাসরি যোগাযোগ করুন।",
    },
    responseTime: {
      en: "Within 1 - 2 Hours",
      bn: "১-২ ঘণ্টার মধ্যে রেসপন্স",
    },
    // Card 1: Hotline
    hotlineBadge: {
      en: "Hotline Support",
      bn: "হটলাইন সাপোর্ট",
    },
    hotlineTitle: {
      en: "Call Directly",
      bn: "সরাসরি কল করুন",
    },
    hotlineSubtitle: {
      en: "Speak directly with our customer support for inquiries or order confirmations.",
      bn: "যেকোনো জিজ্ঞাসা বা দ্রুত অর্ডারের জন্য সরাসরি আমাদের কল সেন্টারে কথা বলুন।",
    },
    hotlineHours: {
      en: "9:00 AM - 10:00 PM (Daily)",
      bn: "সকাল ৯টা - রাত ১০টা (প্রতিদিন)",
    },
    // Card 2: WhatsApp
    whatsappBadge: {
      en: "Instant Assistance",
      bn: "তাৎক্ষণিক সহায়তা",
    },
    whatsappTitle: {
      en: "WhatsApp Chat",
      bn: "হোয়াটসঅ্যাপ চ্যাট",
    },
    whatsappSubtitle: {
      en: "Chat with us directly on WhatsApp for product details, photos, and tracking.",
      bn: "পণ্য বিবরণী, ছবি কিংবা অর্ডার ট্র্যাকিংয়ের জন্য হোয়াটসঅ্যাপে কথা বলুন।",
    },
    whatsappButtonText: {
      en: "Chat on WhatsApp",
      bn: "হোয়াটসঅ্যাপে চ্যাট করুন",
    },
    // Card 3: Address & Warehouse
    addressBadge: {
      en: "Office & Dispatch",
      bn: "প্রধান কেন্দ্র",
    },
    addressTitle: {
      en: "Office & Warehouse",
      bn: "অফিস ও ওয়্যারহাউজ",
    },
    addressLocationTag: {
      en: "Dhaka, Bangladesh",
      bn: "ঢাকা, বাংলাদেশ",
    },
    // Card 4: Email Support
    emailBadge: {
      en: "Email Support",
      bn: "ইমেইল যোগাযোগ",
    },
    emailTitle: {
      en: "Send an Email",
      bn: "ইমেইলে লিখুন",
    },
    emailSubtitle: {
      en: "For business collaborations, bulk queries, or customer support.",
      bn: "কর্পোরেট গিফট প্রপোজাল এবং বাল্ক অর্ডার কোটেশনের জন্য লিখুন।",
    },
    emailTag: {
      en: "Sales & Direct Inquiries",
      bn: "সেলস ও সাধারণ জিজ্ঞাসা",
    },
    faqsTitle: {
      en: "Frequently Asked Questions",
      bn: "সাধারণ প্রশ্নোত্তর",
    },
    faqs: [
      {
        id: "faq-1",
        question: {
          en: "How long does delivery take?",
          bn: "ডেলিভারি হতে কতদিন সময় লাগে?",
        },
        answer: {
          en: "Inside Dhaka: 24 to 48 hours. Outside Dhaka: 2 to 4 working days.",
          bn: "ঢাকার ভেতরে ২৪ থেকে ৪৮ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ২ থেকে ৪ কর্মদিবসে পণ্য পৌঁছে দেওয়া হয়।",
        },
      },
      {
        id: "faq-2",
        question: {
          en: "Can I inspect the parcel on delivery?",
          bn: "ডেলিভারির সময় পণ্য দেখে নেওয়া যাবে কি?",
        },
        answer: {
          en: "Yes, you can check the item in front of the delivery partner before making payment.",
          bn: "হ্যাঁ, ক্যাশ অন ডেলিভারিতে পার্সেল হাতে পেয়ে ডেলিভারিম্যানের সামনে গুণমান চেক করে মূল্য পরিশোধ করতে পারবেন।",
        },
      },
      {
        id: "faq-3",
        question: {
          en: "Are the baby feeding products food-grade safe?",
          bn: "বেবি ফিডিং পণ্যগুলো কি ফুড-গ্রেড ও নিরাপদ?",
        },
        answer: {
          en: "100% yes. All our baby feeding sets and bottles are BPA-free, toxin-free, and tested for high-temperature sterilization.",
          bn: "শতভাগ নিরাপদ। আমাদের সকল বেবি প্রোডাক্ট বিপিএ-মুক্ত, নন-টক্সিক এবং ফুটন্ত পানিতে স্টেরিলাইজেশনের উপযোগী।",
        },
      },
    ],
  },
  deliveryPaymentPage: {
    title: {
      en: "Delivery & Payment Information",
      bn: "ডেলিভারি ও পেমেন্ট তথ্য",
    },
    insideDhakaTitle: {
      en: "Inside Dhaka Delivery",
      bn: "ঢাকার ভিতরে ডেলিভারি",
    },
    insideDhakaTimeline: {
      en: "24 - 48 Hours",
      bn: "২৪ - ৪৮ ঘণ্টা",
    },
    insideDhakaFee: 80,
    outsideDhakaTitle: {
      en: "Outside Dhaka (All Bangladesh)",
      bn: "ঢাকার বাইরে সারা বাংলাদেশ",
    },
    outsideDhakaTimeline: {
      en: "2 - 4 Working Days",
      bn: "২ - ৪ কর্মদিবস",
    },
    outsideDhakaFee: 150,
    promoNotice: {
      en: "Special Promotion: Free nationwide delivery on orders containing 3 or more items or pre-payment via bKash/Nagad!",
      bn: "বিশেষ অফার: ৩টি বা তার বেশি পণ্য অর্ডারে অথবা বিকাশ/নগদে প্রি-পেমেন্টে সারা দেশে ডেলিভারি সম্পূর্ণ ফ্রি!",
    },
    paymentMethodsTitle: {
      en: "Available Payment Methods",
      bn: "পেমেন্ট মাধ্যমসমূহ",
    },
    paymentMethodsSubtitle: {
      en: "We offer 100% secure, transparent, and flexible payment options across Bangladesh.",
      bn: "আমরা দিচ্ছি নিরাপদ ও সহজ সব ধরনের পেমেন্ট সুবিধা।",
    },
    paymentMethods: [
      {
        id: "pm-1",
        icon: "payments",
        badge: {
          en: "Most Popular",
          bn: "সবচেয়ে জনপ্রিয়",
        },
        title: {
          en: "Cash on Delivery (COD)",
          bn: "ক্যাশ অন ডেলিভারি (হাতে পেয়ে মূল্য পরিশোধ)",
        },
        content: {
          en: "Pay the full amount in cash after inspecting the parcel at your doorstep anywhere in Bangladesh. No advance required.",
          bn: "সারাদেশের যেকোনো প্রান্তে ডেলিভারিম্যানের কাছ থেকে পার্সেল দেখে নেওয়ার পর নগদ অর্থে মূল্য পরিশোধ করার পূর্ণ সুবিধা। কোনো অগ্রিম পেমেন্টের প্রয়োজন নেই।",
        },
        instruction: {
          en: "Have exact cash ready at the time of delivery.",
          bn: "ডেলিভারি গ্রহণের সময় নির্ধারিত টাকা সাথে রাখুন।",
        },
      },
      {
        id: "pm-2",
        icon: "account_balance_wallet",
        badge: {
          en: "Instant & Free Shipping",
          bn: "ইনস্ট্যান্ট ও ফ্রি ডেলিভারি",
        },
        title: {
          en: "bKash / Nagad / Rocket Mobile Banking",
          bn: "বিকাশ / নগদ / রকেট পেমেন্ট",
        },
        content: {
          en: "Pre-pay conveniently through your personal bKash, Nagad, or Rocket account. Enjoy instant order dispatch and special pre-payment free shipping perks.",
          bn: "আপনার বিকাশ, নগদ বা রকেট অ্যাকাউন্ট থেকে সহজে পেমেন্ট সম্পন্ন করুন। প্রি-পেমেন্ট অর্ডারে অগ্রাধিকার ডেলিভারি ও ফ্রি শিপিং সুবিধা উপভোগ করুন।",
        },
        instruction: {
          en: "Reference order ID during payment transfer.",
          bn: "পেমেন্ট করার সময় রেফারেন্সে আপনার অর্ডার আইডি উল্লেখ করুন।",
        },
      },
      {
        id: "pm-3",
        icon: "credit_card",
        badge: {
          en: "Visa / Mastercard / AMEX",
          bn: "ভিসা / মাস্টারকার্ড",
        },
        title: {
          en: "Debit & Credit Cards",
          bn: "ডেবিট ও ক্রেডিট কার্ড পেমেন্ট",
        },
        content: {
          en: "Pay securely with any local or international Visa, Mastercard, or American Express card protected by 256-bit SSL encryption.",
          bn: "যেকোনো বাংলাদেশি বা আন্তর্জাতিক ডেবিট/ক্রেডিট কার্ডের মাধ্যমে শতভাগ সুরক্ষিত গেটওয়েতে লেনদেন করুন।",
        },
        instruction: {
          en: "Supports 3D Secure OTP verification.",
          bn: "৩ডি সিকিউর ওয়ান-টাইম পাসওয়ার্ড (OTP) দ্বারা সুরক্ষিত।",
        },
      },
      {
        id: "pm-4",
        icon: "account_balance",
        badge: {
          en: "For Bulk & Corporate",
          bn: "বাল্ক ও কর্পোরেট",
        },
        title: {
          en: "Direct Bank Transfer",
          bn: "সরাসরি ব্যাংক ট্রান্সফার",
        },
        content: {
          en: "Available for corporate gifting, wholesale purchases, and custom orders with official VAT invoice and receipt.",
          bn: "কর্পোরেট গিফটিং, পাইকারি এবং কাস্টম অর্ডারের ক্ষেত্রে সরাসরি ব্যাংক অ্যাকাউন্টে জমা দেওয়ার সুবিধা।",
        },
        instruction: {
          en: "Contact our accounts hotline for banking details.",
          bn: "ব্যাংক তথ্যের জন্য আমাদের হটলাইনে যোগাযোগ করুন।",
        },
      },
    ],
  },
  termsPage: {
    title: {
      en: "Terms & Conditions",
      bn: "শর্তাবলী ও নীতিমালা (Terms & Conditions)",
    },
    subtitle: {
      en: "Please review the terms of service governing purchases and browsing on SimpleGrove.",
      bn: "সিম্পলগ্রোভ থেকে কেনাকাটা ও সেবা গ্রহণের সাধারণ শর্তাবলী নিচে বর্ণিত হলো।",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "term-1",
        title: {
          en: "1. Orders & Pricing",
          bn: "১. অর্ডার ও পণ্যের মূল্য",
        },
        content: {
          en: "All product prices displayed on the store are in Bangladeshi Taka (BDT) and inclusive of applicable standard charges unless explicitly stated.",
          bn: "ওয়েবসাইটে প্রদর্শিত সকল পণ্যের মূল্য বাংলাদেশী টাকায় (BDT) নির্ধারিত। যেকোনো সময় পণ্যের মূল্য বা স্টকে পরিবর্তন আনার অধিকার কর্তৃপক্ষ সংরক্ষণ করে।",
        },
      },
      {
        id: "term-2",
        title: {
          en: "2. Delivery & Acceptance",
          bn: "২. ডেলিভারি ও পার্সেল গ্রহণ",
        },
        content: {
          en: "Customers are kindly requested to verify the parcel upon arrival. In case of any visible defect or wrong item, please notify the hotline immediately.",
          bn: "ক্যাশ অন ডেলিভারিতে পার্সেল পাওয়ার পর পণ্যটি দেখে গ্রহণ করুন। কোনো ত্রুটি পরিলক্ষিত হলে সাথে সাথে আমাদের হটলাইনে জানান।",
        },
      },
    ],
  },
  privacyPage: {
    title: {
      en: "Privacy Policy",
      bn: "গোপনীয়তা নীতি (Privacy Policy)",
    },
    subtitle: {
      en: "Your personal data is safe with us. We never sell or share customer contact details.",
      bn: "আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের সর্বোচ্চ অগ্রাধিকার।",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "priv-1",
        title: {
          en: "Data Collection & Security",
          bn: "তথ্য সংগ্রহ ও নিরাপত্তা",
        },
        content: {
          en: "We only collect necessary information such as name, phone number, and delivery address strictly to process and ship your orders accurately.",
          bn: "অর্ডার প্রক্রিয়াকরণ ও হোম ডেলিভারি নিশ্চিত করার উদ্দেশ্যে শুধুমাত্র নাম, ফোন নম্বর ও পূর্ণ ঠিকানা সংগ্রহ করা হয়।",
        },
      },
    ],
  },
  returnRefundPage: {
    title: {
      en: "Return & Refund Policy",
      bn: "রিটার্ন ও রিফান্ড পলিসি",
    },
    subtitle: {
      en: "Easy, hassle-free 7-day returns for damaged or incorrect items.",
      bn: "৭ দিনের মধ্যে সহজ রিটার্ন ও রিফান্ড সুবিধা।",
    },
    lastUpdated: "2026-10-01",
    sections: [
      {
        id: "ret-1",
        title: {
          en: "7-Day Return Guarantee",
          bn: "৭ দিনের রিপ্লেসমেন্ট পলিসি",
        },
        content: {
          en: "If you receive a defective or mismatched product, notify us within 7 days of delivery for a full replacement or refund.",
          bn: "পণ্যটিতে কোনো ত্রুটি থাকলে ডেলিভারি পাওয়ার ৭ দিনের মধ্যে আমাদের জানালে আমরা সম্পূর্ণ ফ্রিতে রিপ্লেসমেন্ট বা রিফান্ড প্রদান করব।",
        },
      },
    ],
  },
  siteSettings: {
    siteName: {
      en: "SimpleGrove",
      bn: "SimpleGrove (সিম্পলগ্রোভ)",
    },
    tagline: {
      en: "Daily Essentials Made Safe, Simple & Stylish",
      bn: "নিরাপদ, সহজ ও প্রিমিয়াম দৈনন্দিন প্রয়োজনীয় লাইফস্টাইল প্রডাক্টস",
    },
    hotline: "01640305021",
    whatsappNumber: "8801640305021",
    email: "khadimulmanaliam@gmail.com",
    salesEmail: "khadimulmanaliam@gmail.com",
    address: {
      en: "40 Feet Road, Future Town, Bosila, Mohammadpur, Dhaka, Bangladesh",
      bn: "৪০ ফিট রোড, ফিউচার টাউন, বসিলা, মোহাম্মদপুর, ঢাকা, বাংলাদেশ",
    },
    insideDhakaFee: 80,
    outsideDhakaFee: 150,
    freeShippingMinQty: 3,
    metaPixelId: "",
  },
  updatedAt: new Date().toISOString(),
};
