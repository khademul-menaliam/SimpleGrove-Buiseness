"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/language-context";

export function CustomOrderForm() {
  const { isEn } = useLanguage();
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
            {isEn ? "Direct Inquiries & Custom Orders" : "সরাসরি সহায়তা ও কাস্টম অর্ডার"}
          </span>
          <h2 className="font-headline-lg text-xl sm:text-2xl font-bold text-primary mt-1">
            {isEn ? "Send Us a Message / Inquire" : "আমাদের বার্তা পাঠান / অনুসন্ধান"}
          </h2>
        </div>
        <span className="material-symbols-outlined text-bamboo-tan text-[36px]">
          support_agent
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
            {isEn ? "Request Successfully Received!" : "রিকোয়েস্টটি সফলভাবে গৃহীত হয়েছে!"}
          </h3>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            {isEn ? (
              <>Thank you <strong>{fullName}</strong>! Our customer care team will contact you via phone ({phone}) or WhatsApp within 24 hours.</>
            ) : (
              <>ধন্যবাদ <strong>{fullName}</strong>! আমাদের কাস্টমার কেয়ার টিম আগামী ২৪ ঘণ্টার মধ্যে আপনার সাথে ফোন ({phone}) অথবা হোয়াটসঅ্যাপে যোগাযোগ করবে।</>
            )}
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
            className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors cursor-pointer"
          >
            {isEn ? "Send Another Message" : "নতুন বার্তা পাঠান"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Row 1: Name and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Full Name" : "আপনার নাম"} <span className="text-error">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isEn ? "e.g., Tariqul Islam" : "যেমন: তারিকুল ইসলাম"}
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Phone Number" : "মোবাইল নম্বর"} <span className="text-error">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* Row 2: Email & Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Email (Optional)" : "ইমেইল (ঐচ্ছিক)"}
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
                {isEn ? "Inquiry Category" : "জিজ্ঞাসার ধরন"} <span className="text-error">*</span>
              </label>
              <div className="relative">
                <select
                  required
                  value={craftType}
                  onChange={(e) => setCraftType(e.target.value)}
                  className="w-full appearance-none px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all pr-10 cursor-pointer"
                >
                  <option value="" disabled>{isEn ? "Select Category" : "ক্যাটাগরি নির্বাচন করুন"}</option>
                  <option value="baby-care">{isEn ? "Baby Care & Feeding Sets" : "বেবি কেয়ার ও ফিডিং সেট"}</option>
                  <option value="drinkware">{isEn ? "Hydration & Water Bottles" : "ওয়াটার বটল ও ড্রিঙ্কওয়্যার"}</option>
                  <option value="trending">{isEn ? "Smart Gadgets & Small Electronics" : "স্মার্ট গ্যাজেট ও ইলেকট্রনিক্স"}</option>
                  <option value="lifestyle">{isEn ? "Lifestyle, Decor & Handicrafts" : "লাইফস্টাইল ও হোম ডেকর"}</option>
                  <option value="bulk-order">{isEn ? "Bulk Order & Corporate Gift" : "বাল্ক অর্ডার ও কর্পোরেট গিফট"}</option>
                  <option value="other">{isEn ? "Other Questions" : "অন্যান্য জিজ্ঞাসা"}</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-olive text-[20px]">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Quantity (If ordering items)" : "পরিমাণ (কত পিস প্রয়োজন)"}
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Preferred Delivery Location" : "ডেলিভারি লোকেশন"}
              </label>
              <input
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder={isEn ? "e.g., Dhanmondi, Dhaka" : "যেমন: ধানমন্ডি, ঢাকা"}
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* File Upload Zone */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              {isEn ? "Attach Reference Image or Document" : "রেফারেন্স ছবি বা ফাইল যুক্ত করুন"}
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
                {fileName ? (isEn ? `Selected file: ${fileName}` : `নির্বাচিত ফাইল: ${fileName}`) : (isEn ? "Click or drag to attach file" : "ছবি ড্র্যাগ করুন অথবা ক্লিক করে ব্রাউজ করুন")}
              </p>
              <p className="text-xs text-muted-olive">
                {isEn ? "Supported formats: JPG, PNG, WEBP, PDF (Max 10MB)" : "সাপোর্টেড ফরম্যাট: JPG, PNG, WEBP বা PDF (সর্বোচ্চ ১০ মেগাবাইট)"}
              </p>
            </div>
          </div>

          {/* Detailed Specifications Textarea */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              {isEn ? "Your Message or Special Requirements" : "আপনার বার্তা বা বিস্তারিত বিবরণ লিখুন"}
            </label>
            <textarea
              rows={4}
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder={isEn ? "Enter your question, delivery requirement, or order details here..." : "আপনার প্রশ্ন, ডেলিভারি রিকোয়ারমেন্ট বা বিস্তারিত এখানে লিখুন..."}
              className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-y"
            />
          </div>

          {/* Notice Callout */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-container-low text-primary border border-border-warm/60">
            <span className="material-symbols-outlined text-[20px] text-success-leaf shrink-0 mt-0.5">
              info
            </span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-primary">{isEn ? "Note:" : "বিজ্ঞপ্তি:"}</strong>{" "}
              {isEn
                ? "Our support team will review your message and reach out via WhatsApp or phone within 24 hours."
                : "আমাদের কাস্টমার কেয়ার টিম ২৪ ঘণ্টার মধ্যে আপনার সাথে ফোন বা হোয়াটসঅ্যাপে বিস্তারিত আলোচনা করবে।"}
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 rounded-xl bg-primary text-on-primary font-bold text-base hover:bg-success-leaf transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg cursor-pointer"
          >
            {isSubmitting ? (
              <span>{isEn ? "Submitting..." : "জমা হচ্ছে..."}</span>
            ) : (
              <>
                <span>{isEn ? "Send Message (Submit Request)" : "বার্তা জমা দিন (Submit Request)"}</span>
                <span className="material-symbols-outlined text-[22px]">send</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
