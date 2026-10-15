"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/language-context";

export function CustomOrderForm() {
  const { isEn } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState(""); // Anti-bot honeypot

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Cooldown countdown timer to throttle repetitive submissions
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownSeconds > 0) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          location,
          message: specialNotes,
          honeypot,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        setCooldownSeconds(45); // 45 seconds anti-spam cooldown
      } else {
        setErrorMessage(data.message || (isEn ? "Failed to send inquiry. Please try again." : "বার্তা পাঠাতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"));
      }
    } catch {
      setErrorMessage(isEn ? "Network error. Please try again." : "সার্ভার সংযোগে ত্রুটি দেখা দিয়েছে।");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-card rounded-2xl p-6 sm:p-8 border border-border-warm shadow-sm">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-border-warm">
        <div>
          <span className="font-label-sm text-xs text-secondary uppercase tracking-widest font-semibold block">
            {isEn ? "Direct Inquiries & Custom Requests" : "সরাসরি জিজ্ঞাসা ও কাস্টম অর্ডার"}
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
              <>Thank you <strong>{fullName}</strong>! Our customer care team will contact you via phone (<strong>{phone}</strong>) or WhatsApp shortly.</>
            ) : (
              <>ধন্যবাদ <strong>{fullName}</strong>! আমাদের কাস্টমার কেয়ার টিম দ্রুততম সময়ে আপনার সাথে ফোন (<strong>{phone}</strong>) অথবা হোয়াটসঅ্যাপে যোগাযোগ করবে।</>
            )}
          </p>

          <div className="pt-2">
            {cooldownSeconds > 0 ? (
              <p className="text-xs text-muted-olive font-medium">
                {isEn
                  ? `Please wait ${cooldownSeconds}s before submitting another message (anti-spam protection).`
                  : `পরবর্তী বার্তা পাঠানোর জন্য ${cooldownSeconds} সেকেন্ড অপেক্ষা করুন (স্প্যাম প্রতিরোধ ব্যবস্থা)।`}
              </p>
            ) : (
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFullName("");
                  setPhone("");
                  setEmail("");
                  setLocation("");
                  setSpecialNotes("");
                  setFileName(null);
                }}
                className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-success-leaf transition-colors cursor-pointer"
              >
                {isEn ? "Send Another Message" : "নতুন বার্তা পাঠান"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Honeypot hidden input for spam bots */}
          <input
            type="text"
            name="website_url"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
          />

          {errorMessage && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Row 1: Name and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Full Name" : "আপনার নাম"} <span className="text-destructive">*</span>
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
                {isEn ? "Phone Number" : "মোবাইল নম্বর"} <span className="text-destructive">*</span>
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

          {/* Row 2: Email & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs sm:text-sm font-semibold text-primary">
                {isEn ? "Email Address (Optional)" : "ইমেইল (ঐচ্ছিক)"}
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
                {isEn ? "Delivery Area / Location" : "এলাকা / জেলা (ঐচ্ছিক)"}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isEn ? "e.g., Dhanmondi, Dhaka" : "যেমন: ধানমন্ডি, ঢাকা"}
                className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          {/* Detailed Message Textarea */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              {isEn ? "Your Message or Request Details" : "আপনার বার্তা বা বিস্তারিত রিকোয়ারমেন্ট"} <span className="text-destructive">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder={isEn ? "Enter your inquiry, product questions, or request here..." : "আপনার প্রশ্ন, পণ্যের বিবরণ বা বিস্তারিত এখানে লিখুন..."}
              className="px-4 py-2.5 rounded-xl bg-surface-cream text-on-surface text-sm border border-border-warm focus:bg-surface-card focus:border-primary outline-none transition-all resize-y"
            />
          </div>

          {/* Optional File Upload Zone */}
          <div className="flex flex-col gap-1">
            <label className="text-xs sm:text-sm font-semibold text-primary">
              {isEn ? "Attach Reference Photo / File (Optional)" : "রেফারেন্স ছবি বা ফাইল যুক্ত করুন (ঐচ্ছিক)"}
            </label>
            <div
              onClick={() => document.getElementById("fileInput")?.click()}
              className="rounded-2xl p-5 bg-surface-cream/80 border-2 border-dashed border-border-warm text-center flex flex-col items-center justify-center cursor-pointer hover:bg-surface-subtle transition-all group"
            >
              <input
                type="file"
                id="fileInput"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-1.5">
                <span className="material-symbols-outlined text-[22px]">
                  cloud_upload
                </span>
              </div>
              <p className="font-semibold text-xs sm:text-sm text-primary mb-0.5">
                {fileName ? (isEn ? `Selected: ${fileName}` : `নির্বাচিত ফাইল: ${fileName}`) : (isEn ? "Click or drag to attach photo/file" : "ছবি যুক্ত করতে ক্লিক করুন")}
              </p>
              <p className="text-[11px] text-muted-olive">
                {isEn ? "JPG, PNG, WEBP, PDF (Max 10MB)" : "JPG, PNG, WEBP বা PDF (সর্বোচ্চ ১০MB)"}
              </p>
            </div>
          </div>

          {/* Notice Callout */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-low text-primary border border-border-warm/60">
            <span className="material-symbols-outlined text-[18px] text-success-leaf shrink-0 mt-0.5">
              verified
            </span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-primary">{isEn ? "Instant Confirmation:" : "দ্রুত রেসপন্স:"}</strong>{" "}
              {isEn
                ? "Our customer care team responds to all inquiries via WhatsApp or direct phone call."
                : "আমাদের কাস্টমার কেয়ার টিম দ্রুততম সময়ে ফোন অথবা হোয়াটসঅ্যাপে সরাসরি উত্তর প্রদান করে।"}
            </p>
          </div>

          {/* Submit Button with Anti-Spam Throttle Cooldown */}
          <button
            type="submit"
            disabled={isSubmitting || cooldownSeconds > 0}
            className="w-full py-3.5 px-6 rounded-xl bg-primary text-on-primary font-bold text-sm hover:bg-forest-deep transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{isEn ? "Sending Inquiry..." : "জমা হচ্ছে..."}</span>
              </>
            ) : cooldownSeconds > 0 ? (
              <span>
                {isEn ? `Please wait ${cooldownSeconds}s (Anti-Spam)` : `অপেক্ষা করুন ${cooldownSeconds} সেকেন্ড`}
              </span>
            ) : (
              <>
                <span>{isEn ? "Send Inquiry Message" : "বার্তা পাঠান (Send Message)"}</span>
                <span className="material-symbols-outlined text-[20px]">send</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
