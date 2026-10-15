"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";

interface AuthCardProps {
  onSuccess?: () => void;
  defaultMode?: "login" | "register" | "forgot_password";
}

export function AuthCard({ onSuccess, defaultMode = "login" }: AuthCardProps) {
  const { login, register, sendOtp } = useAuth();

  const [mode, setMode] = useState<"login" | "register" | "forgot_password">(defaultMode);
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

  // Forgot Password state
  const [forgotStep, setForgotStep] = useState<"email" | "reset">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtpCode, setForgotOtpCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");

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
      setErrorMessage("Please enter your mobile phone number or email.");
      return;
    }
    if (!loginPassword) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);
    const result = await login(loginIdentifier.trim(), loginPassword);
    setIsLoading(false);

    if (result.success) {
      setSuccessMessage("Logged in successfully! Redirecting...");
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(result.message || "Invalid credentials. Please try again.");
    }
  };

  // REGISTER STEP 1: Request Mandatory OTP
  const handleRequestRegistrationOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!regName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setErrorMessage("Please provide a valid email address to receive your verification OTP.");
      return;
    }
    if (regPhone.trim() && regPhone.trim().replace(/\D/g, "").length < 11) {
      setErrorMessage("Please enter a valid 11-digit mobile number.");
      return;
    }
    if (regPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    const targetEmail = regEmail.trim();

    setIsSendingOtp(true);
    const result = await sendOtp(targetEmail, regPhone.trim(), "register");
    setIsSendingOtp(false);

    if (result.success) {
      setRegStep("otp");
      setOtpCooldown(60);
      setSuccessMessage(
        result.simulated
          ? "Demo Mode: Verification OTP generated."
          : `6-digit verification code sent to ${targetEmail}!`
      );
    } else {
      if (result.cooldownRemaining) {
        setOtpCooldown(result.cooldownRemaining);
      }
      setErrorMessage(result.message || "Failed to send OTP.");
    }
  };

  // REGISTER STEP 2: Submit Registration with OTP
  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorMessage("Please enter the 6-digit OTP code.");
      return;
    }

    const targetEmail = regEmail.trim();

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
      setSuccessMessage("Account registered successfully!");
      if (onSuccess) onSuccess();
    } else {
      setErrorMessage(result.message || "Registration failed.");
    }
  };

  const handleResendOtp = async () => {
    if (otpCooldown > 0) return;
    setErrorMessage("");
    setSuccessMessage("");
    const targetEmail = regEmail.trim();
    setIsSendingOtp(true);
    const result = await sendOtp(targetEmail, regPhone.trim(), "register");
    setIsSendingOtp(false);

    if (result.success) {
      setOtpCooldown(60);
      setSuccessMessage("New OTP code sent!");
    } else {
      if (result.cooldownRemaining) {
        setOtpCooldown(result.cooldownRemaining);
      }
      setErrorMessage(result.message || "Failed to resend OTP.");
    }
  };

  // FORGOT PASSWORD STEP 1: Request Password Reset OTP
  const handleRequestForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!forgotEmail.trim() || !forgotEmail.includes("@")) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsSendingOtp(true);
    const result = await sendOtp(forgotEmail.trim(), undefined, "reset_password");
    setIsSendingOtp(false);

    if (result.success) {
      setForgotStep("reset");
      setOtpCooldown(60);
      setSuccessMessage(
        result.simulated
          ? "Demo Mode: Password reset code generated."
          : `A 6-digit reset code has been sent to ${forgotEmail.trim()}!`
      );
    } else {
      if (result.cooldownRemaining) {
        setOtpCooldown(result.cooldownRemaining);
      }
      setErrorMessage(result.message || "Unable to send password reset code.");
    }
  };

  // FORGOT PASSWORD STEP 2: Verify OTP and Set New Password
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!forgotOtpCode.trim() || forgotOtpCode.trim().length !== 6) {
      setErrorMessage("Please enter the 6-digit reset code sent to your email.");
      return;
    }
    if (forgotNewPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long.");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMessage("New passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otpCode: forgotOtpCode.trim(),
          newPassword: forgotNewPassword.trim(),
        }),
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        setSuccessMessage("Password reset successfully! You can now log in.");
        setMode("login");
        setLoginIdentifier(forgotEmail.trim());
        setLoginPassword("");
        setForgotStep("email");
        setForgotOtpCode("");
        setForgotNewPassword("");
        setForgotConfirmPassword("");
      } else {
        setErrorMessage(data.message || "Failed to reset password.");
      }
    } catch {
      setIsLoading(false);
      setErrorMessage("Network error while resetting password. Please try again.");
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
              {mode === "login"
                ? "login"
                : mode === "forgot_password"
                ? "lock_reset"
                : regStep === "otp"
                ? "mark_email_read"
                : "person_add"}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {mode === "login"
              ? "Customer Login"
              : mode === "forgot_password"
              ? "Reset Password"
              : regStep === "otp"
              ? "Verify OTP Code"
              : "Create Account"}
          </h2>
          {mode === "login" ? (
            <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
              Access order tracking, address book, and exclusive offers using your Phone or Email.
            </p>
          ) : mode === "forgot_password" ? (
            <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
              Recover your account access by verifying a 6-digit OTP sent to your email.
            </p>
          ) : regStep === "otp" ? (
            <p className="text-xs text-neutral-200 mt-1 max-w-xs mx-auto">
              Enter the 6-digit OTP code sent to {targetEmailDisplay}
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
          <span>Log In</span>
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
          <span>Register</span>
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
                Mobile Number or Email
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
                  placeholder="017xxxxxxxx or name@email.com"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-primary">
                  Password
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot_password");
                    setForgotStep("email");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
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
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  <span>Log In to Account</span>
                </>
              )}
            </button>

            {/* Quick Demo Testing Accounts */}
            <div className="mt-4 pt-3 border-t border-border-warm/60">
              <p className="text-[11px] font-bold text-muted-olive text-center mb-2">
                Quick Demo Testing Accounts:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoFill("01712345678", "tanvir123")}
                  className="p-2 rounded-lg bg-surface-subtle hover:bg-surface-container border border-border-warm text-[11px] text-left transition-colors cursor-pointer"
                >
                  <div className="font-bold text-primary truncate">Tanvir (Phone)</div>
                  <div className="text-[10px] text-muted-olive font-mono">01712345678</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoFill("sadia.islam@yahoo.com", "sadia123")}
                  className="p-2 rounded-lg bg-surface-subtle hover:bg-surface-container border border-border-warm text-[11px] text-left transition-colors cursor-pointer"
                >
                  <div className="font-bold text-primary truncate">Sadia (Email)</div>
                  <div className="text-[10px] text-muted-olive font-mono">sadia.islam@...</div>
                </button>
              </div>
            </div>
          </form>
        ) : mode === "forgot_password" ? (
          /* ================= FORGOT / RESET PASSWORD FORM ================= */
          forgotStep === "email" ? (
            <form onSubmit={handleRequestForgotOtp} className="space-y-4 animate-fade-in">
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border-warm text-center space-y-1">
                <p className="text-xs font-semibold text-neutral-800">
                  Enter your registered email address to receive a 6-digit password reset code.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Registered Email Address
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                    <span className="material-symbols-outlined text-[20px] leading-none select-none">
                      mail
                    </span>
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="name@email.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full h-11 pl-11 pr-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSendingOtp}
                className="w-full h-11 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSendingOtp ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending Reset Code...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">send</span>
                    <span>Send Password Reset Code</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  className="text-xs text-muted-olive hover:text-primary font-semibold flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Back to Log In</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5 animate-fade-in">
              <div className="p-3 rounded-2xl bg-surface-subtle border border-border-warm text-center space-y-1">
                <p className="text-xs font-semibold text-neutral-800">
                  Reset code sent to <strong className="text-primary font-mono">{forgotEmail}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary text-center mb-1">
                  Enter 6-Digit Reset Code
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={forgotOtpCode}
                  onChange={(e) => setForgotOtpCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full py-2.5 px-4 text-center font-mono font-extrabold text-xl tracking-[0.4em] bg-surface-subtle rounded-xl border-2 border-primary/40 focus:border-primary text-primary focus:outline-none focus:ring-4 focus:ring-primary/15 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  New Password (6+ characters)
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  className="w-full h-11 px-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Confirm New Password
                  <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={forgotConfirmPassword}
                  onChange={(e) => setForgotConfirmPassword(e.target.value)}
                  className="w-full h-11 px-4 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || forgotOtpCode.length !== 6}
                className="w-full h-11 rounded-xl bg-primary hover:bg-forest-deep text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Resetting Password...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>Set New Password & Log In</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setForgotStep("email");
                    setErrorMessage("");
                  }}
                  className="text-xs text-muted-olive hover:text-primary font-semibold flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Change Email</span>
                </button>
              </div>
            </form>
          )
        ) : regStep === "details" ? (
          /* ================= REGISTER STEP 1: FILL DETAILS ================= */
          <form onSubmit={handleRequestRegistrationOtp} className="space-y-3">
            {/* Row 1: Full Name & Mobile Phone side-by-side on large screens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Full Name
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
                    placeholder="e.g. Tanvir Hasan"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full h-11 pl-11 pr-3 bg-surface-subtle rounded-xl border border-border-warm text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-neutral-400 leading-normal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1">
                  Mobile Phone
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

            {/* Row 2: Email Address in single row (Mandatory for OTP) */}
            <div>
              <label className="block text-xs font-bold text-primary mb-1">
                Email Address
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-0 inset-y-0 w-11 flex items-center justify-center pointer-events-none text-muted-olive">
                  <span className="material-symbols-outlined text-[20px] leading-none select-none">
                    mail
                  </span>
                </div>
                <input
                  type="email"
                  required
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
                  Create Password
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
                  Confirm Password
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
                  <span>Processing Registration...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                  <span>Continue Registration</span>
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
                We sent a 6-digit verification code to:
              </p>
              <p className="text-xs font-bold text-primary font-mono">{targetEmailDisplay}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary text-center mb-1.5">
                Enter 6-Digit Verification OTP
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
                <span>Edit Information</span>
              </button>

              <button
                type="button"
                disabled={otpCooldown > 0 || isSendingOtp}
                onClick={handleResendOtp}
                className={`font-bold transition-colors cursor-pointer ${
                  otpCooldown > 0 ? "text-neutral-400 cursor-not-allowed" : "text-primary hover:underline"
                }`}
              >
                {otpCooldown > 0 ? `Resend Code (${otpCooldown}s)` : "Resend Code"}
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
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>Complete Registration</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
