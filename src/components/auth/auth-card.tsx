"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";

interface AuthCardProps {
  onSuccess?: () => void;
  defaultMode?: "login" | "register";
}

export function AuthCard({ onSuccess, defaultMode = "login" }: AuthCardProps) {
  const { login, register } = useAuth();
  const { isEn } = useLanguage();

  const [mode, setMode] = useState<"login" | "register">(defaultMode);
  const [showPassword, setShowPassword] = useState(false);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!regName.trim()) {
      setErrorMessage(isEn ? "Please enter your full name." : "অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
      return;
    }
    if (!regPhone.trim() || regPhone.trim().replace(/\D/g, "").length < 11) {
      setErrorMessage(isEn ? "Please enter a valid 11-digit mobile number." : "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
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

    setIsLoading(true);
    const result = await register({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim(),
      password: regPassword,
    });
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage(isEn ? "Account registered successfully!" : "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(result.message || (isEn ? "Registration failed." : "নিবন্ধন ব্যর্থ হয়েছে।"));
    }
  };

  const handleDemoFill = (id: string, pass: string) => {
    setLoginIdentifier(id);
    setLoginPassword(pass);
    setMode("login");
  };

  return (
    <div className="w-full max-w-md mx-auto bg-surface-card rounded-3xl border border-border-warm shadow-xl overflow-hidden">
      {/* Header Accent */}
      <div className="bg-[#1B4332] text-white p-6 sm:p-7 text-center relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center mx-auto mb-3 text-bamboo-tan shadow-inner">
            <span className="material-symbols-outlined text-[28px]">
              {mode === "login" ? "login" : "person_add"}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {mode === "login"
              ? isEn
                ? "Customer Login"
                : "গ্রাহক লগইন"
              : isEn
              ? "Create Customer Account"
              : "নতুন অ্যাকাউন্ট তৈরি করুন"}
          </h2>
          <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
            {mode === "login"
              ? isEn
                ? "Access order tracking, address book, and exclusive offers using your Phone or Email."
                : "আপনার মোবাইল নম্বর অথবা ইমেইল ও পাসওয়ার্ড ব্যবহার করে লগইন করুন।"
              : isEn
              ? "One-to-one connected Phone & Email for 100% secure order management."
                : "একবার নিবন্ধন করে সারা দেশে দ্রুত অর্ডার ও রিয়েল-টাইম ট্র্যাকিং করুন।"}
          </p>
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
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === "register"
              ? "bg-primary text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-white/60"
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
          <span>{isEn ? "Register" : "নতুন নিবন্ধন"}</span>
        </button>
      </div>

      <div className="p-6 sm:p-7 space-y-4">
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

        {/* LOGIN FORM */}
        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Mobile Number or Email" : "মোবাইল নম্বর অথবা ইমেইল"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                  person
                </span>
                <input
                  type="text"
                  required
                  placeholder={isEn ? "017xxxxxxxx or name@email.com" : "০১৭১২৩৪৫৬৭৮ অথবা ইমেইল ঠিকানা..."}
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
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
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-2.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-2.5 text-muted-olive hover:text-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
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

            {/* Quick Demo Fill Helper */}
            <div className="mt-4 pt-4 border-t border-border-warm/60">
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
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Full Name" : "পূর্ণ নাম"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                  badge
                </span>
                <input
                  type="text"
                  required
                  placeholder={isEn ? "e.g. Tanvir Hasan" : "যেমন: তানভীর হাসান"}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Mobile Phone" : "মোবাইল নম্বর (1-to-1)"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-2 text-muted-olive text-[18px]">
                    call
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  {isEn ? "Email Address" : "ইমেইল (1-to-1)"}
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-2 text-muted-olive text-[18px]">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-surface-subtle rounded-xl border border-border-warm text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Create Password" : "পাসওয়ার্ড (ন্যূনতম ৬ অক্ষর)"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-2 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-2.5 text-muted-olive hover:text-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                {isEn ? "Confirm Password" : "পাসওয়ার্ড নিশ্চিত করুন"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-olive text-[20px]">
                  lock_reset
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-3"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isEn ? "Creating Account..." : "অ্যাকাউন্ট তৈরি হচ্ছে..."}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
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
