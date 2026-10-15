"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";

interface AuthCardProps {
  onSuccess?: () => void;
  defaultMode?: "login" | "register";
}

export function AuthCard({ onSuccess, defaultMode = "login" }: AuthCardProps) {
  const { login, register, sendOtp } = useAuth();
  const { isEn } = useLanguage();

  const [mode, setMode] = useState<"login" | "register">(defaultMode);
  const [showPassword, setShowPassword] = useState(false);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [regStep, setRegStep] = useState<"details" | "otp">("details");
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // OTP Cooldown & Loading
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Countdown timer for OTP resend cooldown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpCooldown > 0) {
      timer = setInterval(() => {
        setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpCooldown]);

  // LOGIN HANDLER
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!loginIdentifier.trim()) {
      setErrorMessage(isEn ? "Please enter your mobile phone number or email." : "অনুগ্রহ করে আপনার মোবাইল নম্বর অথবা ইমেইল দিন।");
      return;
    }
    if (!loginPassword) {
      setErrorMessage(isEn ? "Please enter your password." : "অনুগ্রহ করে পাসওয়ার্ড দিন।");
      return;
    }

    setIsLoading(true);
    const result = await login(loginIdentifier.trim(), loginPassword);
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage(isEn ? "Logged in successfully! Redirecting..." : "লগইন সফল হয়েছে!");
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(result.message || (isEn ? "Invalid credentials." : "ভুল তথ্য দিয়েছেন। আবার চেষ্টা করুন।"));
    }
  };

  // STEP 1: Validate Registration Details & Request Mandatory OTP
  const handleRequestRegistrationOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!regName.trim()) {
      setErrorMessage(isEn ? "Please enter your full name." : "অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
      return;
    }
    if (!regPhone.trim() && !regEmail.trim()) {
      setErrorMessage(isEn ? "Please provide either a mobile phone or email address." : "অনুগ্রহ করে মোবাইল নম্বর অথবা ইমেইল ঠিকানা দিন।");
      return;
    }
    if (regPhone.trim() && regPhone.trim().replace(/\D/g, "").length < 11) {
      setErrorMessage(isEn ? "Please enter a valid 11-digit mobile number." : "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
      return;
    }
    if (regEmail.trim() && !regEmail.includes("@")) {
      setErrorMessage(isEn ? "Please enter a valid email address." : "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    if (regPassword.length < 6) {
      setErrorMessage(isEn ? "Password must be at least 6 characters." : "পাসওয়ার্ড ন্যূনতম ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage(isEn ? "Passwords do not match." : "পাসওয়ার্ড দুটি মিলছে না।");
      return;
    }

    const targetEmail = regEmail.trim() || `${regPhone.trim().replace(/\D/g, "")}@phone.simplegrove.com`;

    setIsSendingOtp(true);
    const result = await sendOtp(targetEmail, regPhone.trim(), "register");
    setIsSendingOtp(false);

    if (result.success) {
      setRegStep("otp");
      setOtpCooldown(60);
      setSuccessMessage(
        result.simulated
          ? (isEn ? "Demo Mode: Verification OTP generated." : "টেস্টিং মোড: ওটিপি কোড জেনারেট হয়েছে।")
          : (isEn ? `6-digit verification code sent to ${targetEmail}!` : `আপনার ${targetEmail} ঠিকানায় ৬-ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে!`)
      );
    } else {
      if (result.cooldownRemaining) {
        setOtpCooldown(result.cooldownRemaining);
      }
      setErrorMessage(result.message || (isEn ? "Failed to send OTP." : "ওটিপি পাঠাতে সমস্যা হয়েছে।"));
    }
  };

  // STEP 2: Submit Registration with Mandatory OTP Code
  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorMessage(isEn ? "Please enter the 6-digit OTP code." : "অনুগ্রহ করে ৬-ডিজিটের ওটিপি কোডটি লিখুন।");
      return;
    }

    const targetEmail = regEmail.trim() || `${regPhone.trim().replace(/\D/g, "")}@phone.simplegrove.com`;

    setIsLoading(true);
    const result = await register({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: targetEmail,
      password: regPassword,
      otpCode: otpCode.trim(),
    });
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage(isEn ? "Account registered successfully!" : "অ্যাকাউন্ট তৈরি সফল হয়েছে!");
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(result.message || (isEn ? "Registration failed." : "নিবন্ধন ব্যর্থ হয়েছে।"));
    }
  };

  const handleResendOtp = async () => {
    if (otpCooldown > 0) return;
    setErrorMessage("");
    setSuccessMessage("");
    const targetEmail = regEmail.trim() || `${regPhone.trim().replace(/\D/g, "")}@phone.simplegrove.com`;
    setIsSendingOtp(true);
    const result = await sendOtp(targetEmail, regPhone.trim(), "register");
    setIsSendingOtp(false);

    if (result.success) {
      setOtpCooldown(60);
      setSuccessMessage(isEn ? "New OTP code sent!" : "নতুন ওটিপি কোড পাঠানো হয়েছে!");
    } else {
      if (result.cooldownRemaining) {
        setOtpCooldown(result.cooldownRemaining);
      }
      setErrorMessage(result.message || (isEn ? "Failed to resend OTP." : "ওটিপি পাঠাতে সমস্যা হয়েছে।"));
    }
  };

  const handleDemoFill = (id: string, pass: string) => {
    setLoginIdentifier(id);
    setLoginPassword(pass);
    setMode("login");
  };

  const targetEmailDisplay = regEmail.trim() || regPhone.trim();

  return (
    <div className="w-full max-w-md mx-auto bg-surface-card rounded-3xl border border-border-warm shadow-xl overflow-hidden">
      {/* Header Accent */}
      <div className="bg-[#1B4332] text-white p-5 sm:p-6 text-center relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mx-auto mb-2.5 text-bamboo-tan shadow-inner">
            <span className="material-symbols-outlined text-[26px]">
              {mode === "login" ? "login" : regStep === "otp" ? "mark_email_read" : "person_add"}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {mode === "login"
              ? isEn
                ? "Customer Login"
                : "গ্রাহক লগইন"
              : regStep === "otp"
              ? isEn
                ? "Verify OTP Code"
                : "ওটিপি ভেরিফিকেশন"
              : isEn
              ? "Create Account"
              : "নতুন অ্যাকাউন্ট"}
          </h2>
          {mode === "login" ? (
            <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
              {isEn
                ? "Access order tracking, address book, and exclusive offers using your Phone or Email."
                : "আপনার মোবাইল নম্বর অথবা ইমেইল ও পাসওয়ার্ড দিয়ে সরাসরি লগইন করুন।"}
            </p>
          ) : regStep === "otp" ? (
            <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
              {isEn
                ? `Enter the 6-digit OTP code sent to ${targetEmailDisplay}`
                : `${targetEmailDisplay} ঠিকানায় পাঠানো ৬-ডিজিটের কোডটি দিন।`}
            </p>
          ) : null}
        </div>

        {/* Ambient background glow */}
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-emerald-500/20 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-bamboo-tan/20 blur-2xl pointer-events-none" />
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex border-b border-border-warm bg-surface-subtle/60 p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMessage("");
            setSuccessMessage("");
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === "login"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-white/60"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">lock_open</span>
          <span>{isEn ? "Log In" : "লগইন"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMessage("");
            setSuccessMessage("");
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === "register"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-white/60"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
          <span>{isEn ? "Register" : "নিবন্ধন"}</span>
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-start gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs font-semibold flex items-start gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-[18px] shrink-0">check_circle</span>
            <span>{successMessage}</span>
          </div>
        )}

        {/* ================= LOGIN FORM ================= */}
        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Mobile Number or Email" : "মোবাইল নম্বর অথবা ইমেইল"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                  <span className="material-symbols-outlined text-[20px] leading-none select-none">
                    person
                  </span>
                </div>
                <input
                  type="text"
                  required
                  placeholder={isEn ? "017xxxxxxxx or name@email.com" : "০১৭১২৩৪৫৬৭৮ অথবা ইমেইল ঠিকানা..."}
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-primary">
                  {isEn ? "Password" : "পাসওয়ার্ড"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
              </div>
              <div className="relative flex items-center">
                <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                  <span className="material-symbols-outlined text-[20px] leading-none select-none">
                    lock
                  </span>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full h-11 pl-11 pr-11 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 inset-y-0 w-11 flex items-center justify-center text-muted-olive hover:text-primary transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <span className="material-symbols-outlined text-[20px] leading-none select-none">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isEn ? "Logging in..." : "যাচাই করা হচ্ছে..."}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  <span>{isEn ? "Log In to Account" : "লগইন করুন"}</span>
                </>
              )}
            </button>

            {/* Quick Demo Testing Accounts */}
            <div className="mt-4 pt-3 border-t border-border-warm/60">
              <p className="text-[11px] font-bold text-muted-olive text-center mb-2">
                {isEn ? "Quick Demo Testing Accounts:" : "দ্রুত টেস্ট অ্যাকাউন্ট (এক ক্লিকে ট্রাই করুন):"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoFill("01712345678", "tanvir123")}
                  className="p-2 rounded-lg bg-surface-subtle hover:bg-surface-container border border-border-warm text-[11px] text-left transition-colors cursor-pointer"
                >
                  <div className="font-bold text-primary truncate">তানভীর (Phone)</div>
                  <div className="text-[10px] text-muted-olive font-mono">01712345678</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoFill("sadia.islam@yahoo.com", "sadia123")}
                  className="p-2 rounded-lg bg-surface-subtle hover:bg-surface-container border border-border-warm text-[11px] text-left transition-colors cursor-pointer"
                >
                  <div className="font-bold text-primary truncate">সাদিয়া (Email)</div>
                  <div className="text-[10px] text-muted-olive font-mono">sadia.islam@...</div>
                </button>
              </div>
            </div>
          </form>
        ) : regStep === "details" ? (
          /* ================= REGISTER STEP 1: FILL DETAILS ================= */
          <form onSubmit={handleRequestRegistrationOtp} className="space-y-3">
            {/* Row 1: Full Name & Mobile Phone side-by-side on large screens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Full Name" : "পূর্ণ নাম"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[20px] leading-none select-none">
                      badge
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? "e.g. Tanvir Hasan" : "যেমন: তানভীর হাসান"}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full h-11 pl-11 pr-3 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Mobile Phone" : "মোবাইল নম্বর"}
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[20px] leading-none select-none">
                      call
                    </span>
                  </div>
                  <input
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full h-11 pl-11 pr-3 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Email Address in single row */}
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Email Address" : "ইমেইল ঠিকানা"}
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                  <span className="material-symbols-outlined text-[20px] leading-none select-none">
                    mail
                  </span>
                </div>
                <input
                  type="email"
                  placeholder="name@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
              </div>
            </div>

            {/* Row 3: Passwords side-by-side on sm+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Create Password" : "পাসওয়ার্ড (৬+ অক্ষর)"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[20px] leading-none select-none">
                      lock
                    </span>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full h-11 pl-11 pr-11 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 inset-y-0 w-11 flex items-center justify-center text-muted-olive hover:text-primary transition-colors cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <span className="material-symbols-outlined text-[18px] leading-none select-none">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Confirm Password" : "পাসওয়ার্ড নিশ্চিত"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[20px] leading-none select-none">
                      lock_reset
                    </span>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full h-11 pl-11 pr-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full h-11 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-3"
            >
              {isSendingOtp ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isEn ? "Processing Registration..." : "ওটিপি কোড পাঠানো হচ্ছে..."}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                  <span>{isEn ? "Continue Registration" : "নিবন্ধন এগিয়ে নিন"}</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* ================= REGISTER STEP 2: OTP VERIFICATION ================= */
          <form onSubmit={handleCompleteRegistration} className="space-y-4 animate-fade-in">
            <div className="p-4 rounded-2xl bg-surface-subtle border border-border-warm text-center space-y-1">
              <span className="material-symbols-outlined text-[26px] text-wood-brown">
                mark_email_read
              </span>
              <p className="text-xs font-semibold text-neutral-800">
                {isEn ? "We sent a 6-digit verification code to:" : "আমরা ৬-ডিজিটের ওটিপি কোডটি পাঠিয়েছি:"}
              </p>
              <p className="text-xs font-bold text-primary font-mono">{targetEmailDisplay}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary text-center mb-1.5">
                {isEn ? "Enter 6-Digit Verification OTP" : "৬-ডিজিটের ভেরিফিকেশন ওটিপি দিন"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={6}
                autoFocus
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                className="w-full py-3 px-4 text-center font-mono font-extrabold text-2xl tracking-[0.5em] bg-surface-subtle rounded-2xl border-2 border-primary/40 focus:border-primary text-primary focus:outline-none focus:ring-4 focus:ring-primary/15 transition-all"
              />
            </div>

            {/* Resend OTP button with cooldown timer */}
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setRegStep("details");
                  setErrorMessage("");
                }}
                className="text-muted-olive hover:text-primary font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">edit</span>
                <span>{isEn ? "Edit Information" : "তথ্য পরিবর্তন"}</span>
              </button>

              <button
                type="button"
                disabled={otpCooldown > 0 || isSendingOtp}
                onClick={handleResendOtp}
                className={`font-bold transition-colors cursor-pointer ${
                  otpCooldown > 0 ? "text-neutral-400 cursor-not-allowed" : "text-primary hover:underline"
                }`}
              >
                {otpCooldown > 0
                  ? isEn
                    ? `Resend Code (${otpCooldown}s)`
                    : `পুনরায় পাঠান (${otpCooldown}s)`
                  : isEn
                  ? "Resend Code"
                  : "কোড আবার পাঠান"}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || otpCode.length !== 6}
              className="w-full h-11 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-3"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isEn ? "Verifying..." : "যাচাই ও অ্যাকাউন্ট তৈরি হচ্ছে..."}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>{isEn ? "Complete Registration" : "নিবন্ধন সম্পন্ন করুন"}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
