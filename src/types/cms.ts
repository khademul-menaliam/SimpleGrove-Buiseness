export interface BilingualText {
  en: string;
  bn: string;
}

export interface AnnouncementBarConfig {
  enabled: boolean;
  badge: BilingualText;
  text: BilingualText;
  linkText: BilingualText;
  linkUrl: string;
}

export interface HeroMetricItem {
  id?: string;
  value: BilingualText;
  label: BilingualText;
}

export interface HeroSlideItem {
  id: string;
  badge?: BilingualText;
  badgeColor?: string;
  title: BilingualText;
  subtitle: BilingualText;
  imageUrl: string;
  ctaText: BilingualText;
  ctaLink: string;
  secondaryCtaText?: BilingualText;
  secondaryCtaLink?: string;
}

export interface HeroBannerConfig {
  pillBadge: BilingualText;
  headline: BilingualText;
  subHeadline: BilingualText;
  primaryCtaText: BilingualText;
  primaryCtaLink: string;
  secondaryCtaText: BilingualText;
  secondaryCtaLink: string;
  imageUrl: string;
  imageAlt: string;
  cardBadge: BilingualText;
  cardTitle: BilingualText;
  cardSubtitle: BilingualText;
  metrics: HeroMetricItem[];
}

export interface TrustBadgeItem {
  id: string;
  icon: string;
  title: BilingualText;
  description: BilingualText;
}

export interface FeaturedSectionConfig {
  id: string;
  categorySlug: string;
  tag: BilingualText;
  title: BilingualText;
  description: BilingualText;
  ctaText: BilingualText;
  ctaLink: string;
  maxItems: number;
}

export interface BrandPromiseConfig {
  tag: BilingualText;
  title: BilingualText;
  quote: BilingualText;
  button1Text: BilingualText;
  button1Link: string;
  button2Text: BilingualText;
  button2Link: string;
}

export interface TeaserBannerConfig {
  enabled: boolean;
  title: BilingualText;
  description: BilingualText;
  buttonText: BilingualText;
  buttonLink: string;
}

export interface ReviewItem {
  id: string;
  name: BilingualText | string;
  location?: BilingualText | string;
  rating: number;
  comment: string | BilingualText;
  isVerified: boolean;
  featured?: boolean;
  date?: string;
}

export interface FaqItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface ContactPageConfig {
  badge: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  responseTime: BilingualText;
  // Card 1: Hotline
  hotlineBadge: BilingualText;
  hotlineTitle: BilingualText;
  hotlineSubtitle: BilingualText;
  hotlineHours: BilingualText;
  // Card 2: WhatsApp
  whatsappBadge: BilingualText;
  whatsappTitle: BilingualText;
  whatsappSubtitle: BilingualText;
  whatsappButtonText: BilingualText;
  // Card 3: Address & Warehouse
  addressBadge: BilingualText;
  addressTitle: BilingualText;
  addressSubtitle?: BilingualText;
  addressLocationTag: BilingualText;
  // Card 4: Email Support
  emailBadge: BilingualText;
  emailTitle: BilingualText;
  emailSubtitle: BilingualText;
  emailTag: BilingualText;
  // FAQs
  faqsTitle: BilingualText;
  faqs: FaqItem[];
}

export interface PolicySectionItem {
  id: string;
  title: BilingualText;
  content: BilingualText;
}

export interface PaymentMethodItem {
  id: string;
  icon?: string;
  badge?: BilingualText;
  title: BilingualText;
  content: BilingualText;
  instruction?: BilingualText;
}

export interface PolicyPageConfig {
  title: BilingualText;
  subtitle?: BilingualText;
  lastUpdated?: string;
  sections: PolicySectionItem[];
}

export interface DeliveryPaymentConfig {
  title: BilingualText;
  insideDhakaTitle: BilingualText;
  insideDhakaTimeline: BilingualText;
  insideDhakaFee: number;
  outsideDhakaTitle: BilingualText;
  outsideDhakaTimeline: BilingualText;
  outsideDhakaFee: number;
  promoNotice: BilingualText;
  paymentMethodsTitle: BilingualText;
  paymentMethodsSubtitle?: BilingualText;
  paymentMethods: PaymentMethodItem[];
}

export interface SiteSettingsConfig {
  siteName: BilingualText;
  tagline: BilingualText;
  hotline: string;
  whatsappNumber: string;
  email: string;
  salesEmail: string;
  streetAddress?: string;
  city?: string;
  country?: string;
  address: BilingualText;
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingMinQty: number;
  enableFreeShipping?: boolean;
  // Tracking & Pixels
  metaPixelId?: string;
  enableMetaPixel?: boolean;
  googleAnalyticsId?: string;
  enableGoogleAnalytics?: boolean;
  googleTagManagerId?: string;
  enableGoogleTagManager?: boolean;
  tiktokPixelId?: string;
  enableTiktokPixel?: boolean;
  // SEO & Social Sharing
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  seoKeywords?: string;
  seoOgImage?: string;
}

export interface NotFoundPageConfig {
  badge: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  primaryButtonText: BilingualText;
  primaryButtonLink: string;
  secondaryButtonText: BilingualText;
  secondaryButtonLink: string;
}

export interface FullCmsData {
  announcementBar: AnnouncementBarConfig;
  heroBanner: HeroBannerConfig;
  heroSlides?: HeroSlideItem[];
  trustBadges: TrustBadgeItem[];
  featuredSections: FeaturedSectionConfig[];
  brandPromise: BrandPromiseConfig;
  teaserBanner: TeaserBannerConfig;
  customerReviews: ReviewItem[];
  contactPage: ContactPageConfig;
  deliveryPaymentPage: DeliveryPaymentConfig;
  termsPage: PolicyPageConfig;
  privacyPage: PolicyPageConfig;
  returnRefundPage: PolicyPageConfig;
  notFoundPage?: NotFoundPageConfig;
  siteSettings: SiteSettingsConfig;
  updatedAt: string;
}
