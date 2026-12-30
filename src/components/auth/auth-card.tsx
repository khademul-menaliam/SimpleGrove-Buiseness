"use client";

import React, { useState, useEffect } from "react";
import {
  LogIn,
  KeyRound,
  MailCheck,
  UserPlus,
  Unlock,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  Edit3,
  ShieldCheck,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";

interface AuthCardProps {
  onSuccess?: () => void;
  defaultMode?: "login" | "register" | "forgot_password";
  variant?: "card" | "split";
}

export function AuthCard({ onSuccess, defaultMode = "login", variant = "card" }: AuthCardProps) {
  const router = useRouter();
  const { login, register, sendOtp } = useAuth();

  const [mode, setMode] = useState<"login" | "register" | "forgot_password">(defaultMode);
  const [prevDefaultMode, setPrevDefaultMode] = useState(defaultMode);
  const [showPassword, setShowPassword] = useState(false);

  if (defaultMode !== prevDefaultMode) {
    setPrevDefaultMode(defaultMode);
    setMode(defaultMode);
  }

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
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isBusy = isLoading || isSendingOtp || isRedirecting;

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
      setSuccessMessage("Logged in successfully!");
      setIsRedirecting(true);
      if (result.user?.role === "admin") {
        router.push("/secure-panel");
        return;
      }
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
      setIsRedirecting(true);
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


  const targetEmailDisplay = regEmail.trim() || regPhone.trim();
  const isSplit = variant === "split";

  return (
    <div
      className={
        isSplit
          ? "relative w-full"
          : "relative w-full max-w-[420px] mx-auto bg-white rounded-2xl border border-border-warm shadow-sm overflow-hidden"
      }
    >

      {/* Header */}
      <div
        className={
          isSplit
            ? "pb-4 text-left"
            : "bg-white border-b border-border-warm px-5 pt-4 pb-3.5 text-center"
        }
      >
        {!isSplit && (
          <div className="w-9 h-9 rounded-xl bg-brand-soft border border-brand/20 flex items-center justify-center mx-auto mb-2 text-brand">
            {mode === "login" ? (
              <LogIn className="w-4 h-4" />
            ) : mode === "forgot_password" ? (
              <KeyRound className="w-4 h-4" />
            ) : regStep === "otp" ? (
              <MailCheck className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
          </div>
        )}
        <h2
          className={
            isSplit
              ? "text-xl sm:text-2xl font-semibold text-ink tracking-tight"
              : "text-base sm:text-lg font-semibold text-ink tracking-tight"
          }
        >
          {mode === "login"
            ? "Sign in to SimpleGrove"
            : mode === "forgot_password"
            ? "Reset your password"
            : regStep === "otp"
            ? "Verify your email"
            : "Create your account"}
        </h2>
        <p
          className={
            isSplit
              ? "text-xs sm:text-sm text-ink-muted mt-1"
              : "text-[11px] text-ink-muted mt-0.5 max-w-xs mx-auto"
          }
        >
          {mode === "login"
            ? "Enter your mobile number or email and password"
            : mode === "forgot_password"
            ? "Enter your email to receive a 6-digit reset code"
            : regStep === "otp"
            ? `Enter the 6-digit code sent to ${targetEmailDisplay}`
            : "Sign up for faster checkout and order tracking"}
        </p>
      </div>

      {/* Mode Switch Tabs */}
      <div
        className={
          isSplit
            ? "flex rounded-lg border border-border-warm bg-surface-subtle p-1 gap-1 mb-5"
            : "flex border-b border-border-warm bg-surface-subtle p-1 gap-1"
        }
      >
        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setMode("login");
            setErrorMessage("");
            setSuccessMessage("");
          }}
          className={`flex-1 py-2 rounded-md font-medium text-xs sm:text-[13px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
            mode === "login"
              ? "bg-white text-ink shadow-xs border border-border-warm/80"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Unlock className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>Sign in</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setMode("register");
            setErrorMessage("");
            setSuccessMessage("");
          }}
          className={`flex-1 py-2 rounded-md font-medium text-xs sm:text-[13px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
            mode === "register"
              ? "bg-white text-ink shadow-xs border border-border-warm/80"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>Create account</span>
        </button>
      </div>

      <div className={isSplit ? "space-y-3.5" : "p-4 sm:p-5 space-y-3"}>
        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800 flex items-start justify-between gap-2.5 animate-fade-in"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage("")}
              aria-label="Dismiss error"
              className="text-red-500 hover:text-red-700 p-0.5 rounded cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div
            role="status"
            className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 flex items-start gap-2 animate-fade-in"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ================= LOGIN FORM ================= */}
        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Mobile Number or Email <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={isBusy}
                placeholder="017XXXXXXXX or name@email.com"
                value={loginIdentifier}
                onChange={(e) => {
                  setLoginIdentifier(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                className={`w-full h-10.5 px-3.5 bg-surface-subtle rounded-lg border text-sm text-ink focus:outline-none focus:bg-white placeholder:text-gray-400 transition-colors disabled:opacity-60 ${
                  errorMessage
                    ? "border-red-300 focus:border-red-500"
                    : "border-border-warm focus:border-brand"
                }`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-ink">
                  Password <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setMode("forgot_password");
                    setForgotStep("email");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  className="text-xs text-brand hover:underline font-semibold cursor-pointer disabled:opacity-60"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={isBusy}
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  className={`w-full h-10.5 pl-3.5 pr-11 bg-surface-subtle rounded-lg border text-sm text-ink focus:outline-none focus:bg-white placeholder:text-gray-400 transition-colors disabled:opacity-60 ${
                    errorMessage
                      ? "border-red-300 focus:border-red-500"
                      : "border-border-warm focus:border-brand"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 inset-y-0 w-10 flex items-center justify-center text-ink-muted hover:text-brand transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full h-10.5 rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed mt-1"
            >
              {isBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isRedirecting ? "Redirecting..." : "Signing in..."}</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>
        ) : mode === "forgot_password" ? (
          /* ================= FORGOT / RESET PASSWORD FORM ================= */
          forgotStep === "email" ? (
            <form onSubmit={handleRequestForgotOtp} className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Registered Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full h-10.5 px-3.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSendingOtp}
                className="w-full h-11 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSendingOtp ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending Reset Code...</span>
                  </>
                ) : (
                  <span>Send Reset Code</span>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  className="text-xs text-ink-muted hover:text-brand font-semibold flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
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
                    <CheckCircle2 className="w-4.5 h-4.5" />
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
                  <ArrowLeft className="w-4 h-4" />
                  <span>Change Email</span>
                </button>
              </div>
            </form>
          )
        ) : regStep === "details" ? (
          /* ================= REGISTER STEP 1: FILL DETAILS ================= */
          <form onSubmit={handleRequestRegistrationOtp} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Tanvir Hasan"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full h-10.5 px-3.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Mobile Phone
                </label>
                <input
                  type="tel"
                  placeholder="017XXXXXXXX"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full h-10.5 px-3.5 bg-surface-subtle rounded-xl border border-border-warm text-sm font-mono text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="name@email.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full h-10.5 px-3.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="6+ characters"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full h-10.5 pl-3.5 pr-10 bg-surface-subtle rounded-xl border border-border-warm text-sm text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 inset-y-0 w-9 flex items-center justify-center text-ink-muted hover:text-brand transition-colors cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Re-enter password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className="w-full h-10.5 px-3.5 bg-surface-subtle rounded-xl border border-border-warm text-sm text-ink focus:outline-none focus:border-brand focus:bg-white placeholder:text-gray-400 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full h-10.5 rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed mt-1"
            >
              {isBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending code...</span>
                </>
              ) : (
                <span>Create account</span>
              )}
            </button>
          </form>
        ) : (
          /* ================= REGISTER STEP 2: OTP VERIFICATION ================= */
          <form onSubmit={handleCompleteRegistration} className="space-y-4 animate-fade-in">
            <div className="p-4 rounded-2xl bg-surface-subtle border border-border-warm text-center space-y-1">
              <MailCheck className="w-7 h-7 text-wood-brown mx-auto" />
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
                <Edit3 className="w-3.5 h-3.5" />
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
              disabled={isBusy || otpCode.length !== 6}
              className="w-full h-10.5 rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-3"
            >
              {isBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isRedirecting ? "Redirecting..." : "Verifying..."}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4.5 h-4.5" />
                  <span>Complete registration</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
