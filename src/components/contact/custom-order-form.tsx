"use client";

import React, { useState } from "react";
import { siteConfig } from "@/config/site";

export function CustomOrderForm() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [craftType, setCraftType] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [specialNotes, setSpecialNotes] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-border-warm">
        <div>
          <span className="font-label-sm text-xs text-secondary uppercase tracking-widest font-semibold block">
            বুটিক কাস্টমাইজেশন
          </span>
          <h2 className="font-headline-lg text-xl sm:text-2xl font-bold text-primary mt-1">
            কাস্টম ডিজাইনের রিকোয়েস্ট পাঠান
          </h2>
        </div>
        <span className="material-symbols-outlined text-bamboo-tan text-[36px]">
          architecture
        </span>
      </div>

      {submitted ? (
        <div className="p-8 rounded-2xl bg-success-leaf/10 border border-success-leaf/20 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-success-leaf/20 text-success-leaf flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[36px]">
              check_circle
            </span>
          </div>
          <h3 className="font-headline-sm text-xl font-bold text-primary">
            রিকোয়েস্টটি সফলভাবে গৃহীত হয়েছে!
          </h3>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            ধন্যবাদ <strong>{fullName}</strong>! আমাদের ডিজাইন ও কারিগর টিম আগামী ২৪ ঘণ্টার মধ্যে আপনার সাথে ফোন ({phone}) অথবা হোয়াটসঅ্যাপে যোগাযোগ করে বিস্তারিত বাজেট ও নকশার স্কেচ শেয়ার করবে।
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setPhone("");
              setEmail("");
              setCraftType("");
              setDimensions("");
              setQuantity(1);
              setSpecialNotes("");
              setFileName(null);
            }}
            className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors"
          >
            নতুন রিকোয়েস্ট পাঠান
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Row 1: Name and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                আপনার নাম (Full Name) <span className="text-error">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="যেমন: তারিকুল ইসলাম"
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                মোবাইল নম্বর (Phone Number) <span className="text-error">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="০১৭XXXXXXXX"
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* Row 2: Email & Category Dropdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                ইমেইল (ঐচ্ছিক)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@domain.com"
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                কাঙ্ক্ষিত পণ্যের ধরন <span className="text-error">*</span>
              </label>
              <div className="relative">
                <select
                  required
                  value={craftType}
                  onChange={(e) => setCraftType(e.target.value)}
                  className="w-full appearance-none px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all pr-10 cursor-pointer"
                >
                  <option value="" disabled>ক্যাটাগরি নির্বাচন করুন</option>
                  <option value="ceiling-lamp">সিলিং ল্যাম্পশেড (Ceiling Lamp)</option>
                  <option value="restaurant-lighting">রেস্তোরাঁর অ্যাম্বিয়েন্স লাইটিং (Restaurant Lighting)</option>
                  <option value="resort-furniture">রিসোর্টের ফার্নিচার ও স্টোরেজ র‍্যাক</option>
                  <option value="home-decor">কম্বো হোম ডেকর সেট ও ফুলদানি</option>
                  <option value="custom-other">অন্যান্য কাস্টমাইজড কনসেপ্ট</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-olive text-[20px]">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Dimensions and Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                সম্ভাব্য সাইজ বা পরিমাপ
              </label>
              <input
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="যেমন: উচ্চতা ২০ ইঞ্চি, ব্যাস ১৮ ইঞ্চি"
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                পরিমাণ (কত পিস প্রয়োজন) <span className="text-error">*</span>
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* File Upload Zone */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              রেফারেন্স ছবি বা স্কেচ আপলোড করুন
            </label>
            <div
              onClick={() => document.getElementById("fileInput")?.click()}
              className="rounded-2xl p-6 bg-surface-cream/80 border-2 border-dashed border-border-warm text-center flex flex-col items-center justify-center cursor-pointer hover:bg-surface-subtle transition-all group"
            >
              <input
                type="file"
                id="fileInput"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-2">
                <span className="material-symbols-outlined text-[26px]">
                  cloud_upload
                </span>
              </div>
              <p className="font-semibold text-sm text-primary mb-0.5">
                {fileName ? `নির্বাচিত ফাইল: ${fileName}` : "ছবি ড্র্যাগ করুন অথবা ক্লিক করে ব্রাউজ করুন"}
              </p>
              <p className="text-xs text-muted-olive">
                সাপোর্টেড ফরম্যাট: JPG, PNG, WEBP বা PDF (সর্বোচ্চ ১০ মেগাবাইট)
              </p>
            </div>
          </div>

          {/* Detailed Specifications Textarea */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              আপনার বিশেষ চাহিদা বা বিস্তারিত বিবরণ লিখুন
            </label>
            <textarea
              rows={4}
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder="বাঁশের প্যাটার্ন, ফিনিশিং শেড (ন্যাচারাল/ডার্ক বার্নিশ), কোনো নির্দিষ্ট হোল্ডার ফ্রেম প্রয়োজন কি না ইত্যাদি উল্লেখ করুন..."
              className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-y"
            />
          </div>

          {/* Notice Callout */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-container-low text-primary border border-border-warm/60">
            <span className="material-symbols-outlined text-[20px] text-success-leaf shrink-0 mt-0.5">
              info
            </span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-primary">বিজ্ঞপ্তি:</strong> আমাদের ডিজাইন টিম ২৪ ঘণ্টার মধ্যে আপনার সাথে ফোন বা হোয়াটসঅ্যাপে বিস্তারিত আলোচনা ও প্রাথমিক কোটেশন শেয়ার করবে।
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 rounded-xl bg-primary text-on-primary font-bold text-base hover:bg-success-leaf transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            {isSubmitting ? (
              <span>জমা হচ্ছে...</span>
            ) : (
              <>
                <span>কাস্টম রিকোয়েস্ট জমা দিন (Submit Request)</span>
                <span className="material-symbols-outlined text-[22px]">send</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
