import React from "react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { productService } from "@/services/product-service";
import { FeaturedProductsSection } from "@/components/home/featured-products";

export default async function HomePage() {
  const allProducts = await productService.getAllProducts();
  const categories = await productService.getAllCategories();

  return (
    <div className="flex flex-col w-full">
      {/* ========================================================
          HERO SECTION
          ======================================================== */}
      <section className="relative w-full -mt-28 pt-32 sm:pt-36 pb-16 overflow-hidden bg-surface-subtle border-b border-border-warm/60">
        {/* Ambient Organic Background Light Mesh */}
        <div className="absolute -top-24 -left-20 w-96 h-96 rounded-full bg-bamboo-tan/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[32rem] h-[32rem] rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Trust Badge Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high/90 backdrop-blur-md w-fit shadow-sm border border-border-warm/70">
                <span className="w-2.5 h-2.5 rounded-full bg-success-leaf animate-pulse" />
                <span className="font-label-sm text-xs sm:text-sm text-primary font-semibold tracking-wide">
                  ১০,০০০+ সন্তুষ্ট গ্রাহক • ৫ স্টার রেটিং • সারা দেশে ক্যাশ অন ডেলিভারি
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl lg:text-[48px] font-bold text-primary tracking-tight leading-tight">
                প্রাকৃতিক বাঁশের কারুশিল্পে আধুনিক জীবনের ছোঁয়া
              </h1>

              {/* Subtitle */}
              <p className="font-body-lg text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                {siteConfig.descriptionBn}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/shop"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-semibold text-sm sm:text-base shadow-md hover:bg-success-leaf hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    shopping_bag
                  </span>
                  <span>এখনই শপ করুন / Shop Now</span>
                </Link>

                <a
                  href={siteConfig.whatsappUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-bamboo-tan text-primary font-semibold text-sm sm:text-base shadow-sm hover:bg-secondary-container hover:text-charcoal-deep transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    tune
                  </span>
                  <span>কাস্টম অর্ডার করুন / Custom Order</span>
                </a>
              </div>

              {/* Micro Metric Highlights */}
              <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-sm">
                  <p className="font-headline-md text-lg sm:text-xl text-primary font-bold">
                    ১০০%
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    খাঁটি পাহাড়ি বাঁশ
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-sm">
                  <p className="font-headline-md text-lg sm:text-xl text-primary font-bold">
                    ৪৮+ ঘ
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    হস্তশিল্প বুনন সময়
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-card border border-border-warm/80 shadow-sm">
                  <p className="font-headline-md text-lg sm:text-xl text-primary font-bold">
                    ০% প্লাস্টিক
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    পরিবেশবান্ধব প্যাক
                  </p>
                </div>
              </div>
            </div>

            {/* Right Featured Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-surface-card aspect-[4/5] group border border-border-warm/80">
                <Image
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVElu5_lbGCFr8Igc9P6ys18CUfnrlGgxBkvy_ao-p-tuY8wV2ZhZ2MXdC4JRydilyqo-jYSqYYxwxO-EquD5L76a1eTtCrKvAHMHy0o-nkW_F-9j19Qp-quUST7INoevqg647kpILYPiv0PPz-947RpmSVM0SOSBTi2IstVNg9sy1TWfVzNjS5DNqsIo9s3QPKlV01JyQCMQX10n8yv4oLlxkWpLq8xBYVDSlWZ3QebxH-_VAdlLGlw"
                  alt="ডাইনিং রুমে ঝুলন্ত বাঁশের তৈরি ল্যাম্পশেডের উষ্ণ আলো"
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />

                {/* Overlaid Artisanal Tag */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-surface-card/95 backdrop-blur-md shadow-lg flex items-center justify-between border border-border-warm/60">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-xs text-muted-olive uppercase tracking-wider">
                      সিগনেচার কালেকশন
                    </span>
                    <span className="font-headline-sm text-base text-primary font-bold">
                      রয়েল ৩-লেয়ার পেন্ডেন্ট ল্যাম্প
                    </span>
                    <span className="font-price-md text-base font-bold text-success-leaf">
                      ৳ ৩,২০০
                    </span>
                  </div>
                  <Link
                    aria-label="View Product"
                    href="/products/royal-3-tier-bamboo-lamp"
                    className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-success-leaf transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>

              {/* Floating Verified Origin Badge */}
              <div className="absolute -top-3 -right-3 p-3.5 rounded-xl bg-primary text-on-primary shadow-xl hidden sm:flex items-center gap-2 border border-primary-container">
                <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                  verified
                </span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-xs font-semibold">
                    যশোরের ঐতিহ্যবাহী কারুশিল্প
                  </span>
                  <span className="text-[11px] text-on-primary-container">
                    হাতে তৈরি ১০০% নির্ভেজাল
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          VALUE PROPOSITION STRIP (৪টি বিশেষ সুবিধা)
          ======================================================== */}
      <section className="w-full py-12 sm:py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-success-leaf">
                <span className="material-symbols-outlined text-[28px]">eco</span>
              </div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                ১০০% প্রাকৃতিক ও ইকো-ফ্রেন্ডলি
              </h3>
              <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                পরিপক্ক বাঁশ ও সম্পূর্ণ কেমিক্যালমুক্ত ভেষজ ফিনিশিং। পরিবেশ ও স্বাস্থ্য উভয়ের জন্য নিরাপদ।
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-wood-brown">
                <span className="material-symbols-outlined text-[28px]">
                  pan_tool
                </span>
              </div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                কারিগরদের নিখুঁত বুনন
              </h3>
              <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                গ্রামবাংলার সুদক্ষ কারিগরদের গভীর মমতায় নির্মিত সূক্ষ্ম হস্তশিল্প ও অনন্য ডিজাইন।
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[28px]">
                  payments
                </span>
              </div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                ক্যাশ অন ডেলিভারি
              </h3>
              <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                পণ্য সরাসরি হাতে পেয়ে গুণগত মান দেখে মূল্য পরিশোধ করার ১০০% নিরাপদ সুবিধা।
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[28px]">
                  local_shipping
                </span>
              </div>
              <h3 className="font-headline-sm text-base font-bold text-primary">
                সারা দেশে দ্রুত ডেলিভারি
              </h3>
              <p className="font-body-sm text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                অর্ডার কনফার্মেশনের পর ২ থেকে ৫ কার্যদিবসের মধ্যে প্রতিটি জেলায় সুরক্ষিত হোম ডেলিভারি।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          CATEGORY SHOWCASE
          ======================================================== */}
      <section className="w-full py-12 sm:py-16 bg-surface-subtle border-y border-border-warm/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label-sm text-xs text-bamboo-tan font-bold uppercase tracking-wider">
                ক্যাটাগরি অনুযায়ী খুঁজুন
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-1">
                আপনার পছন্দের কারুশিল্প
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-label-lg text-sm text-primary hover:text-success-leaf flex items-center gap-1 font-semibold transition-colors"
            >
              <span>সব ক্যাটাগরি দেখুন</span>
              <span className="material-symbols-outlined text-[18px]">
                east
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center text-center p-4 sm:p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden shadow-inner mb-3 bg-surface-container">
                  <Image
                    src={cat.imageUrl}
                    alt={cat.nameBn}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="(max-width: 640px) 120px, 160px"
                  />
                </div>
                <h3 className="font-headline-sm text-sm sm:text-base font-bold text-primary group-hover:text-success-leaf transition-colors">
                  {cat.nameBn}
                </h3>
                <span className="font-body-sm text-xs text-muted-olive mt-0.5">
                  {cat.itemCount}+ পণ্য সংকলন
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          FEATURED PRODUCTS SECTION
          ======================================================== */}
      <FeaturedProductsSection products={allProducts} />

      {/* ========================================================
          ARTISAN CRAFTSMANSHIP & STORY BANNER
          ======================================================== */}
      <section
        id="artisan-story"
        className="w-full py-16 sm:py-20 bg-primary text-on-primary relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#DDA15E_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Story Text */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-label-sm text-xs text-bamboo-tan font-bold uppercase tracking-wider">
                আমাদের কারিগর ও ঐতিহ্য
              </span>
              <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-4xl font-bold text-on-primary leading-tight">
                যশোরের পল্লী গ্রামের কারুশিল্পীদের হাতে বোনা জীবন্ত সংস্কৃতি
              </h2>
              <p className="font-body-md text-sm sm:text-base text-on-primary-container leading-relaxed">
                যশোরের বাহাদুরপুর ও সংলগ্ন অঞ্চলের দক্ষ কারিগরদের রয়েছে বংশপরম্পরায় বাঁশ ও বেতের বুনন ঐতিহ্য। প্রতিটি পণ্যের বাঁশ পরিপক্ক অবস্থায় সংগ্রহ করে দেশীয় ভেষজ প্রক্রিয়ায় ঘুণপোকা ও আর্দ্রতারোধক করে প্রস্তুত করা হয়।
              </p>
              <p className="font-body-md text-sm sm:text-base text-on-primary-container leading-relaxed">
                আপনার প্রতিটি ক্রয়ের মাধ্যমে সরাসরি সাহায্য পৌঁছে যায় গ্রামীণ নারী ও লোকশিল্পীদের পরিবারে, টিকিয়ে রাখে বাংলাদেশের শতবর্ষের হারানো ঐতিহ্য।
              </p>

              {/* Highlights Bullet Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-primary-container/80 border border-border-warm/20 flex flex-col gap-1">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    verified
                  </span>
                  <span className="font-semibold text-xs sm:text-sm text-on-primary">
                    রাসায়নিকমুক্ত প্রক্রিয়া
                  </span>
                  <span className="text-[11px] text-on-primary-container">
                    সম্পূর্ণ প্রাকৃতিক নিম-তেল ও রোদে শুকানো ট্রিটমেন্ট
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-primary-container/80 border border-border-warm/20 flex flex-col gap-1">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    diversity_1
                  </span>
                  <span className="font-semibold text-xs sm:text-sm text-on-primary">
                    নারী কর্মসংস্থান
                  </span>
                  <span className="text-[11px] text-on-primary-container">
                    ৭০%+ নারী কারিগরের যত্নশীল হাতের ছোঁয়া
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-primary-container/80 border border-border-warm/20 flex flex-col gap-1">
                  <span className="material-symbols-outlined text-bamboo-tan text-[24px]">
                    format_image_left
                  </span>
                  <span className="font-semibold text-xs sm:text-sm text-on-primary">
                    টেকসই মান
                  </span>
                  <span className="text-[11px] text-on-primary-container">
                    বছরের পর বছর স্বাভাবিক রূপ ধরে রাখার নিশ্চয়তা
                  </span>
                </div>
              </div>
            </div>

            {/* Artisan Photo Collage */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-4">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-primary-container aspect-[3/4] border border-border-warm/20">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCgPylBaLB2lRiBiPF--Haoq6fMlAS_ymMKpBNXOJY2FB2KrJ5fz6K02xwIfnATNk4mXX2ik0v9g_F7ZfwCz5DcX6zTlUqZvxqarcLQv90e9oo2wvDV7nGSxG_MirzxyBPn1UTFFZptJggdttuYFwI3CFQ8qyNwSMK1MDdlXKl2kXcwQm_SDkIc3dkBGUohCSK67qV1e20VTsr7uE1D7CjP4lw5gMOvxCnVT5TyyLE3smcq776X6zjwJw"
                    alt="যশোরের মাস্টার কারিগর বাঁশ কাটার কাজ করছেন"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                </div>
                <div className="p-4 rounded-xl bg-primary-container flex items-center gap-3 border border-border-warm/20">
                  <span className="material-symbols-outlined text-bamboo-tan text-[32px]">
                    handyman
                  </span>
                  <div>
                    <span className="font-headline-sm text-sm sm:text-base text-on-primary block font-bold">
                      ১০+ বছর
                    </span>
                    <span className="text-xs text-on-primary-container">
                      অভিজ্ঞ দক্ষ কারিগরি দল
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 pt-6">
                <div className="p-4 rounded-xl bg-primary-container flex items-center gap-3 border border-border-warm/20">
                  <span className="material-symbols-outlined text-bamboo-tan text-[32px]">
                    workspace_premium
                  </span>
                  <div>
                    <span className="font-headline-sm text-sm sm:text-base text-on-primary block font-bold">
                      ঐতিহ্যবাহী মান
                    </span>
                    <span className="text-xs text-on-primary-container">
                      যশোর হস্তশিল্প সমিতি স্বীকৃতি
                    </span>
                  </div>
                </div>
                <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-primary-container aspect-[3/4] border border-border-warm/20">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCvVvvUqSzMFM2cM9o2tdw4-DJ0Zq5-k_SUzf9R5QcGf6aUhTSngyJKBZR4MTz0NfFqrjae8fwynzY0JVZrhkG_Wfmm2gYgwpzyUvPOVEOmPUg8lIOihS6pq-oPnE-uatD3dghM8aRLJC2RIizQSU7u9CdqP0Xl6mnaZhN1NRVN3J6zB8DDifpuegm9GT7T7p_y5x6n2njmL3RUq9eSFOVnBiFFN6mPZso1W3OpcSi8C44hE6ldb7Y94g"
                    alt="নারী কারিগর বাঁশের ল্যাম্পশেড বুনছেন"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          CUSTOMER TESTIMONIALS
          ======================================================== */}
      <section className="w-full py-16 bg-surface-subtle border-b border-border-warm/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="font-label-sm text-xs text-bamboo-tan font-bold uppercase tracking-wider">
              গ্রাহকদের সন্তুষ্টির রিভিউ
            </span>
            <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary mt-1">
              আমাদের পণ্য সম্পর্কে ক্রেতাদের মতামত
            </h2>
            <p className="font-body-md text-sm text-on-surface-variant mt-2">
              সারা বাংলাদেশের হাজারো গৃহকোণ আলোকিত করেছে ব্যাম্বু হ্যান্ডিক্রাফট বিডি-এর নিখুঁত কারুকাজ।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Review 1 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center text-bamboo-tan text-sm">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body-md text-sm text-on-surface leading-relaxed italic">
                  &ldquo;ঝিনুক ল্যাম্পশেডটি হাতে পেয়ে মুগ্ধ হয়েছি! দেয়াল ও সিলিং জুড়ে আলো ছড়ানোর শৈল্পিক প্যাটার্নটি আমাদের ডাইনিং রুমের পুরো চেহারা বদলে দিয়েছে।&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-border-warm/60">
                <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary">
                  ফা
                </div>
                <div>
                  <p className="font-headline-sm text-sm font-semibold text-primary">
                    ফারজানা উর্মি
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    উত্তরা, ঢাকা (ভেরিফাইড ক্রেতা)
                  </p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center text-bamboo-tan text-sm">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body-md text-sm text-on-surface leading-relaxed italic">
                  &ldquo;৩ পিস কম্বো প্যাকটি অর্ডার করেছিলাম। প্যাকেজিং খুব সুরক্ষিত ছিল এবং বাঁশের ফিনিশিং অসাধারণ মসৃণ। ড্রয়িংরুমে মেহমানরা দেখেই প্রশংসা করছেন।&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-border-warm/60">
                <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary">
                  তা
                </div>
                <div>
                  <p className="font-headline-sm text-sm font-semibold text-primary">
                    প্রকৌশলী তানভীর আহমেদ
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    ধানমন্ডি, ঢাকা (ভেরিফাইড ক্রেতা)
                  </p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="p-6 rounded-2xl bg-surface-card border border-border-warm shadow-sm flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center text-bamboo-tan text-sm">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body-md text-sm text-on-surface leading-relaxed italic">
                  &ldquo;প্রাকৃতিক দেশীয় পণ্যের এতো চমৎকার নিখুঁত ফিনিশিং বাংলাদেশে আগে দেখিনি। কোনো ক্ষতিকারক গন্ধ বা রঙ নেই। ৩ দিনেই ক্যাশ অন ডেলিভারি পেয়েছি।&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-border-warm/60">
                <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary">
                  তি
                </div>
                <div>
                  <p className="font-headline-sm text-sm font-semibold text-primary">
                    ডা. তামান্না তিথি
                  </p>
                  <p className="font-body-sm text-xs text-muted-olive">
                    চট্টগ্রাম সদর (ভেরিফাইড ক্রেতা)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          DIRECT ORDER CALLOUT STRIP
          ======================================================== */}
      <section className="w-full py-8 bg-surface-card border-t border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-primary-container text-on-primary flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-border-warm/20">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-14 h-14 rounded-full bg-bamboo-tan text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[32px]">
                  ring_volume
                </span>
              </div>
              <div>
                <h3 className="font-headline-md text-lg sm:text-xl font-bold text-on-primary">
                  ওয়েবসাইট বা ফোনে সরাসরি অর্ডার করতে চান?
                </h3>
                <p className="font-body-sm text-xs sm:text-sm text-on-primary-container mt-0.5">
                  আমাদের কল বা হোয়াটসঅ্যাপ করুন {siteConfig.hotlineDisplay} নাম্বারে। সার্বক্ষণিক সেবা দিতে প্রস্তুত।
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={`tel:${siteConfig.hotline}`}
                className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-surface-card text-primary font-bold text-xs sm:text-sm hover:bg-surface-cream transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span>কল করুন: {siteConfig.hotlineDisplay}</span>
              </a>

              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-success-leaf text-on-primary font-bold text-xs sm:text-sm hover:bg-primary transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>হোয়াটসঅ্যাপ চ্যাট</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
